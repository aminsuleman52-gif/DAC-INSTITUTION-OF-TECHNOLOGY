'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Award,
  FileCode,
  Globe,
  ShoppingBag,
  PlayCircle,
  WalletCards,
  CreditCard,
  FileText,
  Settings,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

interface StudentEnrollment {
  id: string;
  programId: string;
  slug: string;
  title: string;
  school: string;
  currentModule: string | null;
  progressPercent: number;
  situation: string;
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { locale, t } = useTranslation();
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [completedLabsCount, setCompletedLabsCount] = useState<number>(0);
  const [certificatesCount, setCertificatesCount] = useState<number>(0);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    if (!user?.email) return;
    fetch('/api/student/dashboard', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setEnrollments(Array.isArray(data.enrollments) ? data.enrollments : []);
        setCompletedLabsCount(Number(data.completedLabsCount) || 0);
        setCertificatesCount(Number(data.certificatesCount) || 0);
        setCartCount(Number(data.cartCount) || 0);
      })
      .catch(() => {});
  }, [user?.email]);

  if (user?.role === 'admin') {
    return (
      <div className="p-8 sm:p-12 rounded-3xl bg-slate-900 border border-amber-500/30 text-center space-y-5 max-w-xl mx-auto my-16 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-amber-400/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-400/30 shadow-lg shadow-amber-400/10">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
            Institutional Administrator Active
          </span>
          <h2 className="text-2xl font-black text-white">Administrator Console Required</h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
            You are signed in with institutional administrator privileges as <strong className="text-white">{user.name}</strong> ({user.email}). Administrator metrics, student participation, and course ledgers are managed in the Admin Console.
          </p>
        </div>
        <Link
          href={`/${locale}/admin`}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-black text-xs hover:scale-105 active:scale-95 transition shadow-lg shadow-[#00C2FF]/20"
        >
          Open Institutional Admin Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const portalShortcuts = [
    { title: t('student.myCourses', 'My Courses'), icon: Globe, href: `/${locale}/student/courses`, desc: `${enrollments.length} active laboratory tracks` },
    { title: t('student.assessments', 'Exams & Assignments'), icon: FileCode, href: `/${locale}/student/assessments`, desc: 'Midterms, finals & grades' },
    { title: 'Cart', icon: ShoppingBag, href: `/${locale}/cart`, desc: `${cartCount} items pending checkout` },
    { title: 'My Playlist', icon: PlayCircle, href: `/${locale}/student/playlist`, desc: '4 saved video masterclasses' },
    { title: 'Affiliate Program', icon: WalletCards, href: `/${locale}/student/affiliate`, desc: '28,800 ETB earned' },
    { title: t('student.billing', 'Transactions & Receipts'), icon: CreditCard, href: `/${locale}/student/billing`, desc: 'View & download receipts' },
    { title: 'Certificates', icon: FileText, href: `/${locale}/student/certificates`, desc: `${certificatesCount} verified certificate(s)` },
    { title: 'Settings', icon: Settings, href: `/${locale}/student/settings`, desc: 'Profile, theme & security' },
  ];

  return (
    <div className="space-y-8">
      {/* Student Welcome Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> {t('student.dashboardTitle', 'Student LMS Dashboard')}
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            {t('student.welcomeBack', 'Welcome back')}, <span className="text-[#00C2FF]">{user?.name || 'Student'}</span>!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {user?.email || 'student@dacinstitute.edu.et'}
          </p>
        </div>

        <Link
          href={`/${locale}/student/courses`}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition self-start"
        >
          {t('student.resumeLearning', 'Resume Learning')} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800">
          <div className="p-3 bg-[#00C2FF]/10 text-[#00C2FF] rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{enrollments.length}</div>
            <div className="text-xs text-slate-400">Enrolled Courses</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800">
          <div className="p-3 bg-[#16E0BD]/10 text-[#16E0BD] rounded-xl">
            <FileCode className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{completedLabsCount}</div>
            <div className="text-xs text-slate-400">Completed Labs</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800">
          <div className="p-3 bg-[#E5A93C]/10 text-[#E5A93C] rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">{certificatesCount}</div>
            <div className="text-xs text-slate-400">Certificates Earned</div>
          </div>
        </Card>
      </div>

      {/* Connected Student Courses */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">My Active Courses & Laboratories</h2>
          <Link
            href={`/${locale}/student/courses`}
            className="text-xs font-semibold text-[#00C2FF] hover:underline flex items-center gap-1"
          >
            All Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>You are not enrolled in any courses yet.</span>
            <Link href={`/${locale}/courses`} className="text-[#00C2FF] font-semibold hover:underline">
              Browse Programs →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {enrollments.map((course) => (
              <Link
                key={course.id}
                href={`/${locale}/student/classroom/${course.programId}`}
                className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-[#00C2FF]/50 transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30">
                    {course.school}
                  </span>
                  <h3 className="text-base font-bold text-white">{course.title}</h3>
                  <p className="text-xs text-slate-400">
                    {course.currentModule || 'Module 1: Foundations'}
                  </p>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Progress</span>
                    <span className="text-[#00C2FF] font-bold">{course.progressPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] rounded-full"
                      style={{ width: `${course.progressPercent}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Access to Profile Menu Features */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Quick Access Shortcuts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {portalShortcuts.map((sc) => {
            const Icon = sc.icon;
            return (
              <Link
                key={sc.title}
                href={sc.href}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-[#00C2FF]/60 hover:bg-slate-800/80 transition-all flex flex-col justify-between group space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-slate-800 text-[#00C2FF] group-hover:bg-[#00C2FF] group-hover:text-[#0A2540] transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#00C2FF] group-hover:translate-x-1 transition" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white group-hover:text-[#00C2FF] transition">
                    {sc.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{sc.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
