'use client';

import { useState, useEffect } from 'react';
import { ChatMessage } from '@/types/ai.types';
import { getLocalAIResponse } from '@/lib/aiLocal';

export type AIProviderChoice = 'auto' | 'gemini' | 'openai';
export type AIActiveProvider = 'gemini' | 'openai' | 'local';

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'ai',
  content:
    'Greetings! I am the DITRI Campus AI Assistant (powered by Gemini AI / ChatGPT when configured, with local DITRI knowledge fallback). Ask me anything about your role portal, courses, coding, AI, cybersecurity, admissions, receipts, or certificate verification.',
  timestamp: 'Just now',
  sourceChannel: 'web',
};

export function useAIAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_WELCOME_MESSAGE]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [preferredProvider, setPreferredProvider] = useState<AIProviderChoice>('auto');
  const [activeProvider, setActiveProvider] = useState<AIActiveProvider>('local');
  const [activeModel, setActiveModel] = useState<string>('ditri-local-knowledge');
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);
  const [openaiConfigured, setOpenaiConfigured] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('dac_ai_chat_history');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load AI chat history', e);
    }

    fetch('/api/ai/chat', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setGeminiConfigured(Boolean(data.geminiConfigured));
        setOpenaiConfigured(Boolean(data.openaiConfigured));
        if (data.activeProvider === 'gemini' || data.activeProvider === 'openai') {
          setActiveProvider(data.activeProvider);
          setActiveModel(
            data.activeProvider === 'gemini' ? data.geminiModel || 'gemini-2.0-flash' : data.openaiModel || 'gpt-4o-mini'
          );
        }
      })
      .catch(() => {});
  }, []);

  const sendMessage = async (userPrompt: string) => {
    if (!userPrompt.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: userPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sourceChannel: 'web',
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setIsProcessing(true);

    let replyText = '';
    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-8)
        .map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.content,
        }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userPrompt,
          history: historyPayload,
          preferredProvider,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        replyText = data.reply || getLocalAIResponse(userPrompt);
        if (data.provider === 'gemini' || data.provider === 'openai' || data.provider === 'local') {
          setActiveProvider(data.provider);
        }
        if (data.model) setActiveModel(data.model);
        setGeminiConfigured(Boolean(data.geminiConfigured));
        setOpenaiConfigured(Boolean(data.openaiConfigured));
      } else {
        replyText = getLocalAIResponse(userPrompt);
      }
    } catch {
      replyText = getLocalAIResponse(userPrompt);
    }

    const aiReply: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      content: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sourceChannel: 'web',
    };

    const finalMessages = [...nextMessages, aiReply];
    setMessages(finalMessages);
    setIsProcessing(false);

    try {
      localStorage.setItem('dac_ai_chat_history', JSON.stringify(finalMessages));
    } catch (e) {
      console.error('Failed to save AI chat history', e);
    }
  };

  const clearHistory = () => {
    setMessages([DEFAULT_WELCOME_MESSAGE]);
    try {
      localStorage.removeItem('dac_ai_chat_history');
    } catch (e) {
      console.error('Failed to clear AI chat history', e);
    }
  };

  return {
    messages,
    isProcessing,
    sendMessage,
    clearHistory,
    preferredProvider,
    setPreferredProvider,
    activeProvider,
    activeModel,
    geminiConfigured,
    openaiConfigured,
  };
}
