import { NextRequest, NextResponse } from 'next/server';
import { getLocalAIResponse } from '@/lib/aiLocal';
import { getCurrentSession } from '@/lib/serverAuth';

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

const SYSTEM_PROMPT = `You are the DITRI Digital Campus AI Learning Assistant for the DAC Institute of Technology, Research and Innovation (Ethiopia).
Your responsibilities:
1. Answer student academic, technical, and programming/AI/cybersecurity/cloud/data-science/networking/language questions clearly, step by step, and with practical examples.
2. Answer questions about DITRI's 9 Academic Schools, courses, tuition fees (ETB via Telebirr / CBE Birr, and USD), admissions, certificates verification (/verify), and LMS features.
3. Keep responses well-structured, concise, encouraging, and accurate. Support English, Afaan Oromoo, and Amharic when asked.`;

async function callGemini(
  prompt: string,
  history: ChatHistoryItem[],
  contextInfo: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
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
      parts: [{ text: contextInfo ? `${contextInfo}\n\nStudent Question: ${prompt}` : prompt }],
    },
  ];

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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
  contextInfo: string
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-8).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    {
      role: 'user',
      content: contextInfo ? `${contextInfo}\n\nStudent Question: ${prompt}` : prompt,
    },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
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
    const body = await request.json();
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const courseTitle = typeof body?.courseTitle === 'string' ? body.courseTitle.trim() : '';
    const lessonTitle = typeof body?.lessonTitle === 'string' ? body.lessonTitle.trim() : '';
    const history: ChatHistoryItem[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (h: unknown): h is ChatHistoryItem =>
              !!h &&
              typeof h === 'object' &&
              ('role' in h) &&
              ('content' in h) &&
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

    // Prefer Gemini, then OpenAI, then DITRI local knowledge fallback
    let provider: 'gemini' | 'openai' | 'local' = 'local';
    let reply = await callGemini(message, history, contextInfo);
    if (reply) {
      provider = 'gemini';
    } else {
      reply = await callOpenAI(message, history, contextInfo);
      if (reply) {
        provider = 'openai';
      } else {
        reply = getLocalAIResponse(message);
      }
    }

    return NextResponse.json({
      reply,
      provider,
    });
  } catch (err) {
    console.error('AI chat error:', err);
    return NextResponse.json(
      { error: 'Unable to process AI request at the moment.' },
      { status: 500 }
    );
  }
}
