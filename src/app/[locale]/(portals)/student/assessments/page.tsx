'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  ClipboardCheck,
  Send,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

interface StudentAssessmentView {
  id: string;
  programId: string;
  courseTitle: string;
  title: string;
  type: 'Midterm Exam' | 'Final Exam' | 'Assignment';
  instructions: string;
  maxScore: number;
  dueDate: string | null;
  submission?: {
    status: string;
    score?: number | null;
    feedback?: string | null;
  };
}

export default function StudentAssessmentsPage() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<StudentAssessmentView[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAssessment, setActiveAssessment] = useState<StudentAssessmentView | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/assessments', { cache: 'no-store' });
      const data = await res.json();
      const rows = Array.isArray(data?.assessments) ? data.assessments : [];
      setAssessments(
        rows.map((a: {
          id: string;
          programId: string;
          courseTitle: string;
          title: string;
          type: 'Midterm Exam' | 'Final Exam' | 'Assignment';
          instructions: string;
          maxScore: number;
          dueDate: string | null;
          submissionStatus?: string | null;
          score?: number | null;
          feedback?: string | null;
        }) => ({
          ...a,
          submission: a.submissionStatus
            ? { status: a.submissionStatus, score: a.score, feedback: a.feedback }
            : undefined,
        }))
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.email) loadAssessments();
  }, [user?.email, loadAssessments]);

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssessment || !user) return;
    if (!answerText.trim() && !repoUrl.trim()) {
      setNotice({ type: 'error', text: 'Enter your written response or repository URL.' });
      return;
    }

    const res = await fetch('/api/student/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assessmentId: activeAssessment.id,
        programId: activeAssessment.programId,
        assignmentTitle: `${activeAssessment.type}: ${activeAssessment.title}`,
        repoUrl: repoUrl.trim(),
        answerText: answerText.trim(),
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      setNotice({ type: 'error', text: errData?.error || 'Failed to submit work.' });
      return;
    }

    setActiveAssessment(null);
    setAnswerText('');
    setRepoUrl('');
    setNotice({ type: 'success', text: 'Your exam/assignment submission has been recorded!' });
    loadAssessments();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <ClipboardCheck className="w-8 h-8 text-[#00C2FF]" />
          <span>Examinations, Assignments & Grades</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          View published Midterm Exams, Final Exams, and Assignments for your enrolled courses, submit work, and check your marks and feedback.
        </p>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notice.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          Loading your assessments...
        </div>
      ) : assessments.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          No published exams or assignments for your enrolled courses yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assessments.map((a) => (
            <div key={a.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30 font-bold text-[10px]">
                    {a.type}
                  </span>
                  {a.submission ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                        a.submission.status === 'Graded'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {a.submission.status}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 font-bold text-[10px]">
                      Not Submitted
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-white">{a.title}</h3>
                <div className="text-[#16E0BD] font-semibold">{a.courseTitle}</div>
                <p className="text-slate-300 leading-relaxed">{a.instructions}</p>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                  <span>Max Score: {a.maxScore} pts</span>
                  {a.dueDate && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Due: {new Date(a.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {a.submission?.status === 'Graded' && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                    <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <Award className="w-4 h-4" /> Score: {a.submission.score} / {a.maxScore}
                    </div>
                    {a.submission.feedback && (
                      <p className="text-slate-200">Instructor Feedback: {a.submission.feedback}</p>
                    )}
                  </div>
                )}
              </div>

              {!a.submission && (
                <button
                  type="button"
                  onClick={() => setActiveAssessment(a)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Submit {a.type}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {activeAssessment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitWork}
            className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Submit {activeAssessment.type}</h3>
              <button type="button" onClick={() => setActiveAssessment(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-slate-300 font-semibold">{activeAssessment.title}</div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Written Answer / Solution Summary</label>
              <textarea
                rows={5}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write your exam response or project summary..."
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">GitHub Repository / Document URL (Optional)</label>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer"
            >
              Submit for Grading
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
