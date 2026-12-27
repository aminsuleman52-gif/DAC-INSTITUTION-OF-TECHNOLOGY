'use client';

import React, { useState } from 'react';
import { Send, Sparkles, Bot, User } from 'lucide-react';

interface TutorTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface InLessonAITutorProps {
  courseTitle?: string;
  lessonTitle?: string;
}

export const InLessonAITutor: React.FC<InLessonAITutorProps> = ({
  courseTitle = 'DITRI Course',
  lessonTitle = 'Active Lesson',
}) => {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<TutorTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [providerLabel, setProviderLabel] = useState('AI Tutor Ready');

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const nextHistory: TutorTurn[] = [...history, { role: 'user', content: trimmed }];
    setHistory(nextHistory);
    setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          courseTitle,
          lessonTitle,
          history,
        }),
      });
      const data = await res.json();
      if (data?.provider === 'gemini') setProviderLabel('Gemini AI');
      else if (data?.provider === 'openai') setProviderLabel('ChatGPT (OpenAI)');
      else setProviderLabel('Local Tutor');
      const reply =
        data?.reply ||
        `Let's break down "${trimmed}" in the context of ${lessonTitle}. Ask follow-up questions anytime.`;
      setHistory([...nextHistory, { role: 'assistant', content: reply }]);
    } catch {
      setHistory([
        ...nextHistory,
        {
          role: 'assistant',
          content: 'Unable to reach the AI Tutor right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-white">
          <Sparkles className="w-4 h-4 text-[#00C2FF]" />
          <span>In-Lesson AI Study Tutor</span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30">
          {providerLabel}
        </span>
      </div>

      {history.length === 0 ? (
        <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70 text-slate-300 leading-relaxed">
          Ask any question about <strong className="text-white">{lessonTitle}</strong>, code examples, or key concepts.
        </div>
      ) : (
        <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
          {history.map((turn, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border leading-relaxed whitespace-pre-wrap ${
                turn.role === 'user'
                  ? 'bg-[#00C2FF]/10 border-[#00C2FF]/30 text-white'
                  : 'bg-slate-800/80 border-slate-700 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1 text-slate-400">
                {turn.role === 'user' ? (
                  <>
                    <User className="w-3 h-3 text-[#00C2FF]" /> You
                  </>
                ) : (
                  <>
                    <Bot className="w-3 h-3 text-[#16E0BD]" /> AI Tutor
                  </>
                )}
              </div>
              {turn.content}
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about this lesson..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C2FF]"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="p-2 rounded-lg bg-[#00C2FF] text-[#0A2540] font-bold disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
