'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Search,
  BookOpen,
  Award,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Lock,
  AlertCircle,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface ParentEnrollmentView {
  id: string;
  courseTitle: string;
  situation: string;
  attendance: string;
  participationRate: number;
  progressPercent: number;
}

interface ParentSubmissionView {
  id: string;
  assignmentTitle: string;
  status: string;
  score: number | null;
}

interface ParentOrderView {
  id: string;
  transactionId: string;
  totalETB: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  courseSummary: string;
}

export default function ParentPortalPage() {
  const { locale } = useTranslation();
  const { user, isLoggedIn } = useAuth();
  const [studentEmail, setStudentEmail] = useState('');
  const [hasChecked, setHasChecked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [enrollments, setEnrollments] = useState<ParentEnrollmentView[]>([]);
  const [submissions, setSubmissions] = useState<ParentSubmissionView[]>([]);
  const [orders, setOrders] = useState<ParentOrderView[]>([]);

  useEffect(() => {
    if (user?.email && !studentEmail) {
      setStudentEmail(user.email);
    }
  }, [user?.email, studentEmail]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = (studentEmail || user?.email || '').trim().toLowerCase();
    if (!target) return;
    setErrorMsg('');
    setIsLoading(true);
    try {
      const res = await fetch(`/api/parent?email=${encodeURIComponent(target)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Authorization required to inspect student progress.');
        setEnrollments([]);
        setSubmissions([]);
        setOrders([]);
        setHasChecked(false);
        return;
      }
      setEnrollments(Array.isArray(data?.enrollments) ? data.enrollments : []);
      setSubmissions(Array.isArray(data?.submissions) ? data.submissions : []);
      setOrders(Array.isArray(data?.orders) ? data.orders : []);
      setHasChecked(true);
    } catch {
      setErrorMsg('Network error while loading authorized records.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-bold border border-[#16E0BD]/30">
            <ShieldCheck className="w-3.5 h-3.5" /> Authorized Parent & Guardian Visibility
          </div>
          <h1 className="text-3xl font-black text-white">Parent & Guardian Portal</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Monitor authorized student course progress, attendance, graded assessments, and tuition receipts.
          </p>
        </div>

        <Link
          href={`/${locale}/school-of-kids`}
          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-white text-xs font-bold flex items-center gap-2 self-start"
        >
          School of Kids (Ages 6–18) <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {!isLoggedIn ? (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4 max-w-xl mx-auto">
          <Lock className="w-8 h-8 text-[#00C2FF] mx-auto" />
          <h2 className="text-lg font-bold text-white">Authentication Required</h2>
          <p className="text-xs text-slate-400">
            To protect student privacy, academic records and payment receipts are only accessible to signed-in students, approved guardians, or administrators.
          </p>
          <Link
            href={`/${locale}/login?next=/${locale}/parent`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs"
          >
            Sign In to Continue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          <form
            onSubmit={handleLookup}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row gap-3 items-center text-xs"
          >
            <input
              required
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              placeholder="Enter authorized student email..."
              className="flex-1 w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Search className="w-4 h-4" /> {isLoading ? 'Loading...' : 'View Authorized Progress'}
            </button>
          </form>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {hasChecked && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#00C2FF]" /> Active Courses
                  </div>
                  <div className="text-2xl font-black text-white mt-1">{enrollments.length}</div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#16E0BD]" /> Graded Submissions
                  </div>
                  <div className="text-2xl font-black text-white mt-1">
                    {submissions.filter((s) => s.status === 'Graded').length}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#E5A93C]" /> Payment Orders
                  </div>
                  <div className="text-2xl font-black text-white mt-1">{orders.length}</div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
                <h2 className="text-base font-bold text-white">Attendance & Course Progress</h2>
                {enrollments.length === 0 ? (
                  <p className="text-slate-400">No active enrollments found for {studentEmail}.</p>
                ) : (
                  <div className="space-y-3">
                    {enrollments.map((en) => (
                      <div key={en.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/70 space-y-2">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-bold text-white text-sm">{en.courseTitle}</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {en.situation}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          Attendance: {en.attendance} • Participation: {en.participationRate}% • Progress: {en.progressPercent}%
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#00C2FF] to-[#16E0BD]"
                            style={{ width: `${en.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-xs">
                <h2 className="text-base font-bold text-white">Payment & Receipt Records</h2>
                {orders.length === 0 ? (
                  <p className="text-slate-400">No payment receipts found.</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.map((o) => (
                      <div key={o.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/70 flex justify-between items-center">
                        <div>
                          <div className="font-mono font-bold text-[#00C2FF]">{o.transactionId}</div>
                          <div className="text-white font-semibold">{o.courseSummary}</div>
                          <div className="text-slate-400">{o.paymentMethod} • {o.status} • {o.createdAt}</div>
                        </div>
                        <div className="text-right font-bold text-white">
                          {o.totalETB.toLocaleString()} ETB
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
