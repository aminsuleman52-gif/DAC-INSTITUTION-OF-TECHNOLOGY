'use client';

import { useState, useEffect } from 'react';
import { ChatMessage } from '@/types/ai.types';
import { getLocalAIResponse } from '@/lib/aiLocal';

const DEFAULT_WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'ai',
  content: 'Greetings! I am the DITRI Campus AI Advisor. I can guide you through our 9 specialized academic schools (including the School of Languages: Afaan Oromoo, Amharic, English, Arabic), explain admissions & fees, assist with student billing receipts, or verify graduation certificates. How can I assist you today?',
  timestamp: 'Just now',
  sourceChannel: 'web',
};

export function useAIAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_WELCOME_MESSAGE]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Load chat history from localStorage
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

    // Instant local processing with 120ms natural micro-cadence
    setTimeout(() => {
      const replyText = getLocalAIResponse(userPrompt);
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
    }, 120);
  };

  const clearHistory = () => {
    setMessages([DEFAULT_WELCOME_MESSAGE]);
    try {
      localStorage.removeItem('dac_ai_chat_history');
    } catch (e) {
      console.error('Failed to clear AI chat history', e);
    }
  };

  return { messages, isProcessing, sendMessage, clearHistory };
}