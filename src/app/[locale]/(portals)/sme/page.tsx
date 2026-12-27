'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Star,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/authContext';

interface SmeCourseRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  status: string;
  school: string;
  instructorName: string;
  modulesCount: number;
  lessonsCount: number;
  assessmentsCount: number;
  latestReviewStatus: string | null;
  latestRating: number | null;
}

interface SmeAssessmentRow {
  id: string;
  title: string;
  type: string;
  status: string;
  maxScore: number;
  courseTitle: string;
  createdBy: string;
  dueDate: string | null;
}

interface SmeReviewRow {
  id: string;
  programId: string;
  courseTitle: string;
  school: string;
  reviewerName: string;
  rating: number;
  reviewStatus: 'Approved' | 'Needs Revision' | 'Under Review';
  comments: string;
  createdAt: string;
}

function SmeDashboardContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<'reviews' | 'courses' | 'assessments'>('reviews');
  const [courses, setCourses] = useState<SmeCourseRow[]>([]);
  const [assessments, setAssessments] = useState<SmeAssessmentRow[]>([]);
  const [reviews, setReviews] = useState<SmeReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewStatus, setReviewStatus] = useState<'Approved' | 'Needs Revision' | 'Under Review'>('Approved');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab === 'courses' || tab === 'assessments' || tab === 'reviews') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/sme/overview', { cache: 'no-store' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err?.error || 'Failed to load SME portal data.');
        return;
      }
      const data = await res.json();
      const loadedCourses: SmeCourseRow[] = Array.isArray(data?.courses) ? data.courses : [];
      setCourses(loadedCourses);
      setAssessments(Array.isArray(data?.assessments) ? data.assessments : []);
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
      if (loadedCourses.length > 0) {
        setSelectedProgramId((prev) => prev || loadedCourses[0].id);
      }
    } catch {
      setErrorMsg('Network error loading SME portal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProgramId || !comments.trim()) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/sme/overview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: selectedProgramId,
          rating,
          reviewStatus,
          comments: comments.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Failed to submit review.');
        return;
      }
      setComments('');
      setNotice('Technical SME curriculum audit saved to PostgreSQL!');
      setTimeout(() => setNotice(''), 4000);
      loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/sme/overview?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setNotice('SME audit record removed.');
      setTimeout(() => setNotice(''), 3000);
      loadData();
    }
  };

  const approvedCount = courses.filter((c) => c.latestReviewStatus === 'Approved').length;

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-400/15 text-orange-300 text-xs font-bold border border-orange-400/30">
            <Award className="w-3.5 h-3.5 text-orange-400" /> Subject Matter Expert (SME) Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Curriculum Quality &amp; Technical Standards Audit
          </h1>
          <p className="text-xs text-slate-300">
            Signed in as <strong>{user?.name || 'SME Reviewer'}</strong> • Audit courses, modules, lessons, and assessments.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-orange-400 text-white text-xs font-bold flex items-center gap-2 self-start cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-orange-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh Audits
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Courses Audited / Total</div>
          <div className="text-2xl font-black text-white mt-1">
            {approvedCount} / {courses.length}
          </div>
        </Card>
        <Card className="p-5 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">SME Review Reports</div>
          <div className="text-2xl font-black text-orange-400 mt-1">{reviews.length}</div>
        </Card>
        <Card className="p-5 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Assessments Under QA</div>
          <div className="text-2xl font-black text-[#00C2FF] mt-1">{assessments.length}</div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'reviews', label: 'Curriculum Reviews', icon: Award },
          { id: 'courses', label: 'Course Audits', icon: BookOpen },
          { id: 'assessments', label: 'Assessment QA', icon: ClipboardCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                active
                  ? 'bg-orange-400 text-[#0A2540] border-orange-400'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSubmitReview}
            className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs self-start"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-orange-400" /> Submit SME Curriculum Audit
            </h2>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Course / Program</label>
              <select
                required
                value={selectedProgramId}
                onChange={(e) => setSelectedProgramId(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Audit Decision</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as typeof reviewStatus)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="Approved">Approved</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Needs Revision">Needs Revision</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Quality Rating (1–5)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Technical Evaluation Notes</label>
              <textarea
                required
                rows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Evaluate syllabus accuracy, lab depth, and industry alignment..."
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-400 to-amber-300 text-[#0A2540] font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving Audit...' : 'Save SME Audit to PostgreSQL'}
            </button>
          </form>

          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">Published SME Audits ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-slate-400">No curriculum reviews recorded yet.</p>
            ) : (
              reviews.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-white">{r.courseTitle}</div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.reviewStatus === 'Approved'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : r.reviewStatus === 'Needs Revision'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {r.reviewStatus}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="Delete review"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-slate-300">{r.comments}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 text-amber-300 font-semibold">
                      <Star className="w-3 h-3 fill-amber-300" /> {r.rating}/5 • By {r.reviewerName}
                    </span>
                    <span>{r.createdAt}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white">Curriculum Coverage Inspection ({courses.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Course</th>
                  <th className="py-2.5 pr-3">Instructor</th>
                  <th className="py-2.5 pr-3">Modules / Lessons</th>
                  <th className="py-2.5 pr-3">Publish State</th>
                  <th className="py-2.5">Latest SME Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-3">
                      <div className="font-bold text-white">{c.title}</div>
                      <div className="text-[11px] text-slate-400">{c.school}</div>
                    </td>
                    <td className="py-3 pr-3">{c.instructorName}</td>
                    <td className="py-3 pr-3">
                      {c.modulesCount} modules • {c.lessonsCount} lessons • {c.assessmentsCount} exams
                    </td>
                    <td className="py-3 pr-3">{c.status}</td>
                    <td className="py-3 font-bold text-orange-300">
                      {c.latestReviewStatus ? `${c.latestReviewStatus} (${c.latestRating}/5)` : 'Pending Audit'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
          <h2 className="text-base font-bold text-white">Assessment Quality Assurance ({assessments.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold text-[#00C2FF]">{a.type}</span>
                  <span className="text-slate-400">Max: {a.maxScore} pts</span>
                </div>
                <div className="font-bold text-white">{a.title}</div>
                <div className="text-slate-400">{a.courseTitle} • By {a.createdBy}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SmeDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading SME dashboard...</div>}>
      <SmeDashboardContent />
    </Suspense>
  );
}
