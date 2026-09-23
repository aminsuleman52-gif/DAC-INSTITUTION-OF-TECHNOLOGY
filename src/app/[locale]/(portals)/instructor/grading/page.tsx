'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileCheck2,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Award,
  FileCode,
  Check,
  X,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface Submission {
  id: string;
  student: string;
  course: string;
  assignment: string;
  submittedAt: string;
  repoUrl: string;
  status: 'Pending' | 'Graded';
  score?: number;
  feedback?: string;
}

const DEFAULT_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-1',
    student: 'Murad Sufiyan Muhammed',
    course: 'Generative AI & LLM Systems',
    assignment: 'Lab 3: LoRA Fine-Tuning & Quantization Pipeline',
    submittedAt: 'Today at 09:40 AM',
    repoUrl: 'github.com/murad-sufiyan/lora-quant-ditri',
    status: 'Pending',
  },
  {
    id: 'sub-2',
    student: 'Liya Kassa',
    course: 'SOC Operations & Ethical Hacking',
    assignment: 'Lab 2: Wireshark Packet Forensics & Triage',
    submittedAt: 'Yesterday at 04:15 PM',
    repoUrl: 'github.com/liya-kassa/forensics-lab-ditri',
    status: 'Pending',
  },
  {
    id: 'sub-3',
    student: 'Dawit Kebede',
    course: 'Generative AI & LLM Systems',
    assignment: 'Lab 2: Custom Multi-Agent Tool Calling with LangGraph',
    submittedAt: 'Sep 20, 2026',
    repoUrl: 'github.com/dawit-kebede/langgraph-agent-dac',
    status: 'Pending',
  },
];

export default function GradingCenterPage() {
  const { locale } = useTranslation();
  const [submissions, setSubmissions] = useState<Submission[]>(DEFAULT_SUBMISSIONS);
  const [filter, setFilter] = useState<'all' | 'pending' | 'graded'>('all');

  // Modal states
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [score, setScore] = useState<number>(95);
  const [feedback, setFeedback] = useState<string>('Impressive laboratory execution. Fully passes all test fixtures.');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('dac_instructor_submissions');
      if (stored) {
        setSubmissions(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveSubmissions = (newSubs: Submission[]) => {
    setSubmissions(newSubs);
    try {
      localStorage.setItem('dac_instructor_submissions', JSON.stringify(newSubs));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenGrade = (sub: Submission) => {
    setSelectedSub(sub);
    setScore(sub.score || 95);
    setFeedback(sub.feedback || 'Impressive laboratory execution. Code is clean and modular.');
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    const updated = submissions.map((s) =>
      s.id === selectedSub.id
        ? {
            ...s,
            status: 'Graded' as const,
            score: Number(score),
            feedback,
          }
        : s
    );

    saveSubmissions(updated);
    setSelectedSub(null);
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (filter === 'pending') return s.status === 'Pending';
    if (filter === 'graded') return s.status === 'Graded';
    return true;
  });

  const pendingCount = submissions.filter((s) => s.status === 'Pending').length;
  const gradedCount = submissions.filter((s) => s.status === 'Graded').length;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/instructor`}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio Overview
        </Link>
      </div>

      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <FileCheck2 className="w-8 h-8 text-[#16E0BD]" />
            <span>Grading Center & Assessment Review</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Evaluate cohort submissions, inspect student GitHub commits, and assign certified grade percentages.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              filter === 'all'
                ? 'bg-[#00C2FF] text-[#0A2540]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              filter === 'pending'
                ? 'bg-amber-400 text-[#0A2540]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('graded')}
            className={`px-3 py-1.5 rounded-lg font-bold transition ${
              filter === 'graded'
                ? 'bg-emerald-400 text-[#0A2540]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Graded ({gradedCount})
          </button>
        </div>
      </div>

      {/* Submissions List */}
      <div className="space-y-3">
        {filteredSubmissions.map((sub) => (
          <div
            key={sub.id}
            className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition shadow-lg text-xs"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">{sub.student}</span>
                <span className="text-slate-500">•</span>
                <span className="text-[#00C2FF] font-semibold">{sub.course}</span>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                    sub.status === 'Pending'
                      ? 'bg-amber-400/10 text-amber-400 border border-amber-400/30'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {sub.status === 'Graded' ? `Graded (${sub.score}%)` : 'Pending Review'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <FileCode className="w-4 h-4 text-slate-500" />
                <span>{sub.assignment}</span>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <span className="font-mono">{sub.submittedAt}</span>
                <span>•</span>
                <span className="text-slate-400 font-mono flex items-center gap-1">
                  Repo: <span className="text-slate-300">{sub.repoUrl}</span>
                </span>
              </div>

              {sub.status === 'Graded' && sub.feedback && (
                <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 text-[11px] text-slate-300 mt-2">
                  <strong className="text-emerald-400">Faculty Notes:</strong> {sub.feedback}
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleOpenGrade(sub)}
                className="px-4 py-2 rounded-xl bg-[#00C2FF]/15 hover:bg-[#00C2FF] text-[#00C2FF] hover:text-[#0A2540] font-bold text-xs transition cursor-pointer"
              >
                {sub.status === 'Pending' ? 'Grade & Approve' : 'Update Score'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Grading Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setSelectedSub(null)}
              className="absolute right-5 top-5 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Review & Assign Grade</h3>
                <p className="text-xs text-slate-400">{selectedSub.course}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Student:</span>
                <strong className="text-white">{selectedSub.student}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assignment:</span>
                <span className="text-slate-200">{selectedSub.assignment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Code Repository:</span>
                <span className="text-[#00C2FF] font-mono">{selectedSub.repoUrl}</span>
              </div>
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Grade Score (0 - 100)
                </label>
                <div className="relative">
                  <input
                    required
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(Number(e.target.value))}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-base font-bold outline-none focus:border-[#00C2FF]"
                  />
                  <span className="absolute right-4 top-3 text-slate-400 font-bold">%</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Faculty Feedback & Review Comments
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 shadow-lg shadow-[#00C2FF]/20"
                >
                  <Check className="w-4 h-4" /> Save Score & Approve
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}