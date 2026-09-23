'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface Question {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
}

const SAMPLE_QUIZ: Question[] = [
  {
    id: 1,
    text: 'What is the primary role of Retrieval-Augmented Generation (RAG) in an enterprise AI system?',
    options: [
      'It speeds up model inference through 8-bit quantization',
      'It grounds language model responses in verified external documents',
      'It trains models from scratch without GPU accelerators',
      'It encrypts PostgreSQL database tables'
    ],
    correctIndex: 1,
  },
];

export const QuizEngine: React.FC = () => {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const question = SAMPLE_QUIZ[0];
  const isCorrect = selectedAnswer === question.correctIndex;

  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
      <div className="flex justify-between items-center pb-3 border-b border-slate-800">
        <span className="text-xs font-mono text-[#00C2FF]">Knowledge Check</span>
        <span className="text-xs text-slate-400">1 of 1 Question</span>
      </div>

      <p className="text-sm font-semibold text-white">{question.text}</p>

      <div className="space-y-2.5">
        {question.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => !isSubmitted && setSelectedAnswer(idx)}
            className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition ${
              selectedAnswer === idx
                ? 'border-[#00C2FF] bg-[#00C2FF]/10 text-white'
                : 'border-slate-800 bg-slate-800/40 text-slate-300 hover:border-slate-700'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {!isSubmitted ? (
        <button
          onClick={() => selectedAnswer !== null && setIsSubmitted(true)}
          disabled={selectedAnswer === null}
          className="px-6 py-2.5 bg-[#00C2FF] text-[#0A2540] font-bold text-xs rounded-xl disabled:opacity-50"
        >
          Submit Answer
        </button>
      ) : (
        <div className={`p-4 rounded-xl flex items-center gap-2.5 text-xs ${
          isCorrect ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'
        }`}>
          {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{isCorrect ? 'Correct! RAG grounds generation in authorized institutional knowledge.' : 'Incorrect. RAG connects models to indexed factual data sources.'}</span>
        </div>
      )}
    </div>
  );
};