'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  FileCheck2,
  ArrowLeft,
  Award,
  FileCode,
  Check,
  X,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface Submission {
  id: string;
  student: string;
  course: string;
  assignment: string;
  submittedAt: string;
  repoUrl?: string;
  answerText?: string;
  status: 'Pending' | 'Graded';
  score?: number | null;
  feedback?: string | null;
}

export default function GradingCenterPage() {
  const { locale } = useTranslation();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'graded'>('all');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [score, setScore] = useState<number>(95);
  const [feedback, setFeedback] = useState<string>(
    'Impressive laboratory execution. Fully passes all test fixtures.'
  );

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/submissions', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setSubmissions(Array.isArray(data?.submissions) ? data.submissions : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const handleOpenGrade = (sub: Submission) => {
    setSelectedSub(sub);
    setScore(sub.score ?? 95);
    setFeedback(
      sub.feedback || 'Impressive laboratory execution. Code is clean and modular.'
    );
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;
    const res = await fetch('/api/instructor/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: selectedSub.id,
        score: Number(score),
        feedback,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      setNotice({ type: 'error', text: err?.error || 'Failed to save grade.' });
      return;
    }

    setSelectedSub(null);
    setNotice({ type: 'success', text: 'Grade saved to PostgreSQL.' });
    setTimeout(() => setNotice(null), 4000);
    loadSubmissions();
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
            <span>Grading Center &amp; Assessment Review</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Evaluate cohort submissions, inspect student repositories, and assign verified grades.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              filter === 'all' ? 'bg-[#00C2FF] text-[#0A2540]' : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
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
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              filter === 'graded'
                ? 'bg-emerald-400 text-[#0A2540]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Graded ({gradedCount})
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          Loading student submissions...
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          No submissions match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition shadow-lg text-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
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

                {sub.answerText && (
                  <p className="text-slate-400 max-w-2xl">{sub.answerText}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  <span className="font-mono">{sub.submittedAt}</span>
                  {sub.repoUrl && (
                    <>
                      <span>•</span>
                      <a
                        href={sub.repoUrl.startsWith('http') ? sub.repoUrl : `https://${sub.repoUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#00C2FF] font-mono hover:underline flex items-center gap-1"
                      >
                        {sub.repoUrl} <ExternalLink className="w-3 h-3" />
                      </a>
                    </>
                  )}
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
      )}

      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative">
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
                <h3 className="text-base font-bold text-white">Review &amp; Assign Grade</h3>
                <p className="text-xs text-slate-400">{selectedSub.course}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-2 mb-4">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Student:</span>
                <strong className="text-white">{selectedSub.student}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Assignment:</span>
                <span className="text-slate-200 text-right">{selectedSub.assignment}</span>
              </div>
              {selectedSub.repoUrl && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Repository:</span>
                  <span className="text-[#00C2FF] font-mono truncate">{selectedSub.repoUrl}</span>
                </div>
              )}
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
                  Faculty Feedback &amp; Review Comments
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
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 shadow-lg shadow-[#00C2FF]/20 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Save Score &amp; Approve
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
