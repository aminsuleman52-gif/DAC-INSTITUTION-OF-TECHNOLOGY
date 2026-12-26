'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, PlayCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface EnrolledCourseView {
  id: string;
  title: string;
  school: string;
  instructor: string;
  progress: number;
  nextLesson: string;
  totalLessons: number;
  completedLessons: number;
}

export default function MyCoursesPage() {
  const { locale, t } = useTranslation();
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourseView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (!user?.email) {
      setLoading(false);
      return;
    }
    fetch('/api/student/courses', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { courses: [] }))
      .then((data) => {
        setEnrolledCourses(Array.isArray(data?.courses) ? data.courses : []);
      })
      .finally(() => setLoading(false));
  }, [user?.email]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            {t('student.myCourses', 'My Enrolled Courses')}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {t('student.welcomeBack', 'Welcome back')},{' '}
            <span className="text-[#00C2FF] font-semibold">{user?.name || 'Student'}</span>. Continue your hands-on laboratory modules.
          </p>
        </div>
        <Link
          href={`/${locale}/courses`}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white text-xs font-bold transition flex items-center gap-2 self-start"
        >
          <BookOpen className="w-4 h-4" /> Browse Course Catalog
        </Link>
      </div>

      {loading ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          {t('common.loading', 'Loading...')}
        </div>
      ) : enrolledCourses.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">No Enrolled Courses Yet</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Browse our 9 Academic Schools and enroll in a program to unlock video lectures, labs, and assessments.
          </p>
          <Link
            href={`/${locale}/courses`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs"
          >
            Explore Courses Marketplace <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-[#00C2FF]/60 flex flex-col justify-between transition-all shadow-xl space-y-5"
            >
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-[#16E0BD] uppercase tracking-wider">
                  {c.school}
                </span>
                <h3 className="text-lg font-bold text-white leading-snug">{c.title}</h3>
                <p className="text-xs text-slate-400">Instructor: {c.instructor}</p>

                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Progress</span>
                    <span className="font-semibold text-white">{c.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] rounded-full transition-all duration-500"
                      style={{ width: `${c.progress}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {c.completedLessons} of {c.totalLessons} lessons completed
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl space-y-1">
                <div className="text-[10px] font-mono text-[#00C2FF] uppercase">Current Focus</div>
                <div className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                  <PlayCircle className="w-3.5 h-3.5 text-[#16E0BD] flex-shrink-0" />
                  <span className="truncate">{c.nextLesson}</span>
                </div>
              </div>

              <Link
                href={`/${locale}/student/classroom/${c.id}`}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-[1.02] active:scale-95 transition"
              >
                Continue Learning <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
