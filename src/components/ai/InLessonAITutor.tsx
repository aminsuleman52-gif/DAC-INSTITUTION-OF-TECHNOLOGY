'use client';

import React, { useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';

export const InLessonAITutor: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setTimeout(() => {
      setTutorReply(
        `Concept Explanation: "${question}" is an important component of this lesson. Focus on how memory isolation and architectural layers separate responsibilities in real-world systems.`
      );
      setLoading(false);
      setQuestion('');
    }, 600);
  };

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
      <div className="flex items-center gap-2 font-bold text-white">
        <Sparkles className="w-4 h-4 text-[#00C2FF]" />
        <span>In-Lesson AI Study Tutor</span>
      </div>

      {tutorReply && (
        <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 leading-relaxed">
          {tutorReply}
        </div>
      )}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about this module..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#00C2FF]"
        />
        <button
          type="submit"
          disabled={loading}
          className="p-2 rounded-lg bg-[#00C2FF] text-[#0A2540] font-bold disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};