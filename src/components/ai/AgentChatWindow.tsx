'use client';

import React, { useRef, useEffect } from 'react';
import Link from 'next/link';
import { X, Send, RotateCcw, Sparkles, ExternalLink } from 'lucide-react';
import { useAIAgent } from '@/hooks/useAIAgent';
import { SocialIntegrationPills } from './SocialIntegrationPills';

interface AgentChatWindowProps {
  onClose: () => void;
}

const QUICK_SUGGESTIONS = [
  'School of Languages',
  'Tuition Fees & Telebirr',
  'How to Apply',
  'Student Billing & Receipts',
  'Verify Certificate',
  '5 Research Centers',
  'Afaan Oromoo',
  'በአማርኛ',
];

export const AgentChatWindow: React.FC<AgentChatWindowProps> = ({ onClose }) => {
  const {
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
  } = useAIAgent();
  const [input, setInput] = React.useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    sendMessage(input);
    setInput('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isProcessing) return;
    sendMessage(suggestion);
  };

  // Helper to render message content with bold text, bullets, and clickable links
  const renderFormattedContent = (content: string) => {
    const lines = content.split('\n');

    return lines.map((line, lineIdx) => {
      // Check for route links like /admissions, /verify, /schools, etc.
      const urlPattern = /(\/[a-zA-Z0-9\-_/]+)/g;
      const parts = line.split(urlPattern);

      return (
        <div key={lineIdx} className={line.startsWith('•') || line.startsWith('-') ? 'pl-2 my-0.5' : 'my-0.5'}>
          {parts.map((part, partIdx) => {
            if (part.startsWith('/') && !part.includes(' ') && part.length > 2) {
              return (
                <Link
                  key={partIdx}
                  href={part}
                  onClick={onClose}
                  className="font-bold underline text-[#00C2FF] hover:text-[#16E0BD] transition px-1 py-0.5 rounded bg-black/20"
                >
                  {part}
                </Link>
              );
            }

            // Bold formatting **text**
            if (part.includes('**')) {
              const boldParts = part.split('**');
              return (
                <span key={partIdx}>
                  {boldParts.map((bp, bIdx) =>
                    bIdx % 2 === 1 ? <strong key={bIdx} className="font-bold text-white">{bp}</strong> : bp
                  )}
                </span>
              );
            }

            return <span key={partIdx}>{part}</span>;
          })}
        </div>
      );
    });
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-2rem)] h-[560px] bg-[#061322] border border-slate-700 rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden text-white animate-in fade-in slide-in-from-bottom-5 duration-200">
      {/* Header */}
      <div className="px-4 py-3 bg-[#0A2540] border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#00C2FF] to-[#16E0BD] flex items-center justify-center text-[#0A2540] font-black text-xs shadow-md shadow-[#00C2FF]/30">
            AI
          </div>
          <div>
            <h3 className="text-xs font-bold leading-tight flex items-center gap-1.5 text-white">
              DITRI Campus Advisor
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[10px] text-[#16E0BD] font-mono">
              {activeProvider === 'gemini'
                ? `Gemini AI (${activeModel})`
                : activeProvider === 'openai'
                  ? `ChatGPT OpenAI (${activeModel})`
                  : 'Local Knowledge Engine'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={clearHistory}
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#00C2FF] hover:bg-slate-800/80 transition"
            title="Clear Chat History"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition"
            title="Close Assistant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* AI Provider Switcher (Auto / Gemini / ChatGPT) */}
      <div className="bg-[#0D2238] px-3 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'auto', label: 'Auto' },
              { id: 'gemini', label: `Gemini${geminiConfigured ? ' ✓' : ''}` },
              { id: 'openai', label: `ChatGPT${openaiConfigured ? ' ✓' : ''}` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPreferredProvider(opt.id)}
              className={`px-2 py-0.5 rounded-md font-bold transition cursor-pointer ${preferredProvider === opt.id
                  ? 'bg-[#00C2FF] text-[#0A2540]'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <SocialIntegrationPills />
      </div>
      {!geminiConfigured && !openaiConfigured && (
        <div className="px-3 py-1 bg-amber-500/10 border-b border-amber-500/20 text-[10px] text-amber-300 flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 shrink-0" />
          <span>Add GEMINI_API_KEY or OPENAI_API_KEY in env for live LLM replies.</span>
        </div>
      )}

      {/* Quick Suggestion Chips */}
      <div className="px-3 py-2 bg-[#061322]/90 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px]">
        {QUICK_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => handleSuggestionClick(suggestion)}
            className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700/80 hover:border-[#00C2FF] hover:text-[#00C2FF] transition whitespace-nowrap active:scale-95"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-md ${m.sender === 'user'
                  ? 'bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-semibold rounded-br-none'
                  : 'bg-slate-800/95 text-slate-200 border border-slate-700/90 rounded-bl-none'
                }`}
            >
              {renderFormattedContent(m.content)}
              <div
                className={`text-[9px] mt-1 text-right ${m.sender === 'user' ? 'text-[#0A2540]/70' : 'text-slate-400'
                  }`}
              >
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex items-center gap-2 text-[11px] text-[#00C2FF] italic px-2">
            <span className="w-2 h-2 rounded-full bg-[#00C2FF] animate-ping" />
            Analyzing DITRI knowledge base...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-[#0A2540] border-t border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about schools, languages, fees, billing, verify..."
          className="flex-1 bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00C2FF] transition"
        />
        <button
          type="submit"
          disabled={isProcessing || !input.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold disabled:opacity-40 transition hover:brightness-110 active:scale-95 shadow-md"
          title="Send query"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};