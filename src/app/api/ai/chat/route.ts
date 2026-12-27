import { NextRequest, NextResponse } from 'next/server';
import { getLocalAIResponse } from '@/lib/aiLocal';
import { getCurrentSession } from '@/lib/serverAuth';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/lib/rateLimit';

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

type ProviderChoice = 'auto' | 'gemini' | 'openai';
type ActiveProvider = 'gemini' | 'openai' | 'local';

const SYSTEM_PROMPT = `You are the DITRI Digital Campus AI Assistant for the DAC Institute of Technology, Research and Innovation (Ethiopia).
Your responsibilities:
1. Answer student academic, technical, and programming/AI/cybersecurity/cloud/data-science/networking/language questions clearly, step by step, and with practical examples.
2. Support signed-in Admin, School Admin, SME, and Instructor staff with portal workflows, curriculum quality standards, admissions, grading, and analytics questions.
3. Answer questions about DITRI's Academic Schools, courses, tuition fees (ETB via Telebirr / CBE Birr, and USD), admissions, certificate verification (/verify), and LMS features.
4. Keep responses well-structured, concise, accurate, and multilingual (English, Afaan Oromoo, Amharic, Arabic) when asked.`;

function getProviderConfig() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const openaiKey = process.env.OPENAI_API_KEY?.trim() || '';
  const geminiModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
  const openaiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  const activeProvider: ActiveProvider = geminiKey
    ? 'gemini'
    : openaiKey
    ? 'openai'
    : 'local';

  return {
    geminiConfigured: Boolean(geminiKey),
    openaiConfigured: Boolean(openaiKey),
    geminiKey,
    openaiKey,
    geminiModel,
    openaiModel,
    activeProvider,
  };
}

export async function GET() {
  const cfg = getProviderConfig();
  return NextResponse.json({
    geminiConfigured: cfg.geminiConfigured,
    openaiConfigured: cfg.openaiConfigured,
    geminiModel: cfg.geminiModel,
    openaiModel: cfg.openaiModel,
    activeProvider: cfg.activeProvider,
  });
}

async function callGemini(
  prompt: string,
  history: ChatHistoryItem[],
  contextInfo: string,
  apiKey: string,
  model: string
): Promise<string | null> {
  if (!apiKey) return null;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    {
      role: 'user',
      parts: [{ text: contextInfo ? `${contextInfo}\n\nUser Message: ${prompt}` : prompt }],
    },
  ];

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 900,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Gemini API error:', res.status, errText);
    return null;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof text === 'string' && text.trim() ? text.trim() : null;
}

async function callOpenAI(
  prompt: string,
  history: ChatHistoryItem[],
  contextInfo: string,
  apiKey: string,
  model: string
): Promise<string | null> {
  if (!apiKey) return null;

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    {
      role: 'user',
      content: contextInfo ? `${contextInfo}\n\nUser Message: ${prompt}` : prompt,
    },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.5,
      max_tokens: 900,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('OpenAI API error:', res.status, errText);
    return null;
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  return typeof text === 'string' && text.trim() ? text.trim() : null;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    const ip = getClientIp(request);
    const rateKey = session ? `ai:chat:user:${session.userId}` : `ai:chat:ip:${ip}`;
    const limitRes = checkRateLimit(rateKey, { limit: 25, windowMs: 15 * 60 * 1000 });
    if (!limitRes.allowed) {
      return rateLimitResponse(limitRes.retryAfterSeconds);
    }

    const body = await request.json();
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const courseTitle = typeof body?.courseTitle === 'string' ? body.courseTitle.trim() : '';
    const lessonTitle = typeof body?.lessonTitle === 'string' ? body.lessonTitle.trim() : '';
    const preferredProvider: ProviderChoice =
      body?.preferredProvider === 'gemini' || body?.preferredProvider === 'openai'
        ? body.preferredProvider
        : 'auto';

    const history: ChatHistoryItem[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (h: unknown): h is ChatHistoryItem =>
              !!h &&
              typeof h === 'object' &&
              'role' in h &&
              'content' in h &&
              typeof (h as ChatHistoryItem).content === 'string'
          )
          .map((h: ChatHistoryItem) => ({
            role: h.role === 'assistant' ? 'assistant' : 'user',
            content: h.content,
          }))
      : [];

    if (!message) {
      return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
    }

    const contextParts: string[] = [];
    if (session) {
      contextParts.push(`Active User: ${session.name} (Role: ${session.role})`);
    }
    if (courseTitle) contextParts.push(`Current Course: ${courseTitle}`);
    if (lessonTitle) contextParts.push(`Current Lesson: ${lessonTitle}`);
    const contextInfo = contextParts.join(' | ');

    const cfg = getProviderConfig();
    let provider: ActiveProvider = 'local';
    let model = 'ditri-local-knowledge';
    let reply: string | null = null;

    if (preferredProvider === 'openai') {
      reply = await callOpenAI(message, history, contextInfo, cfg.openaiKey, cfg.openaiModel);
      if (reply) {
        provider = 'openai';
        model = cfg.openaiModel;
      } else {
        reply = await callGemini(message, history, contextInfo, cfg.geminiKey, cfg.geminiModel);
        if (reply) {
          provider = 'gemini';
          model = cfg.geminiModel;
        }
      }
    } else {
      reply = await callGemini(message, history, contextInfo, cfg.geminiKey, cfg.geminiModel);
      if (reply) {
        provider = 'gemini';
        model = cfg.geminiModel;
      } else {
        reply = await callOpenAI(message, history, contextInfo, cfg.openaiKey, cfg.openaiModel);
        if (reply) {
          provider = 'openai';
          model = cfg.openaiModel;
        }
      }
    }

    if (!reply) {
      reply = getLocalAIResponse(message);
    }

    return NextResponse.json({
      reply,
      provider,
      model,
      geminiConfigured: cfg.geminiConfigured,
      openaiConfigured: cfg.openaiConfigured,
    });
  } catch (err) {
    console.error('AI chat error:', err);
    return NextResponse.json(
      { error: 'Unable to process AI request at the moment.' },
      { status: 500 }
    );
  }
}
