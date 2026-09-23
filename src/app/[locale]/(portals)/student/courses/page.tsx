'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, PlayCircle, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

export default function MyCoursesPage() {
  const { locale } = useTranslation();
  const { user } = useAuth();

  const enrolledCourses = [
    {
      id: 'course-ai-01',
      title: 'Generative AI & LLM Systems Professional',
      school: 'School of Artificial Intelligence',
      progress: 78,
      completedLessons: 28,
      totalLessons: 36,
      nextLesson: 'Building Multi-Agent RAG Architectures',
      instructor: 'Dr. Mohammedamin Abadiga',
    },
    {
      id: 'course-sec-01',
      title: 'Certified Ethical Hacker & SOC Operations',
      school: 'School of Cybersecurity',
      progress: 45,
      completedLessons: 18,
      totalLessons: 40,
      nextLesson: 'Memory Inversion & Threat Intelligence Telemetry',
      instructor: 'Eng. Solomon Tadesse',
    },
    {
      id: 'course-ds-01',
      title: 'Applied Enterprise Data Science & Big Data',
      school: 'School of Data Science',
      progress: 92,
      completedLessons: 33,
      totalLessons: 36,
      nextLesson: 'Capstone Defense: Banking Telemetry Analysis',
      instructor: 'Dr. Helen Mengistu',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white">My Enrolled Courses</h1>
          <p className="text-sm text-slate-400 mt-1">
            Welcome back, <span className="text-[#00C2FF] font-semibold">{user?.name || 'Murad Sufiyan'}</span>. Continue your hands-on laboratory modules.
          </p>
        </div>
        <Link
          href={`/${locale}/courses`}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white text-xs font-bold transition flex items-center gap-2 self-start"
        >
          <BookOpen className="w-4 h-4" /> Browse Course Catalog
        </Link>
      </div>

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

              {/* Progress Bar */}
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
              <div className="text-[10px] font-mono text-[#00C2FF] uppercase">Next Module</div>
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
    </div>
  );
}
