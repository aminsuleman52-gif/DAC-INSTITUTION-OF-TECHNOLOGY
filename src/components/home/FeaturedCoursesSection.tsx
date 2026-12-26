'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Clock,
  Smartphone,
  Award,
  ArrowRight,
  Sparkles,
  UserCheck,
  Tag,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { formatCurrency } from '@/lib/formatters';
import { EnrollCourseButton } from '@/components/courses/EnrollCourseButton';

interface CatalogCourse {
  id: string;
  slug: string;
  title: string;
  description: string;
  schoolId: string;
  school: string;
  category: string;
  thumbnailUrl: string;
  level: string;
  duration: string;
  priceUSD: number;
  priceETB: number;
  originalPriceUSD?: number;
  originalPriceETB?: number;
  badge?: string;
  mobileFriendly?: boolean;
  mode: string;
  instructorName: string;
}

const FILTER_TABS = [
  { id: 'all', label: 'All Tracks' },
  { id: 'ai', label: 'AI & Data' },
  { id: 'cyber', label: 'Cybersecurity' },
  { id: 'dev', label: 'Software & Cloud' },
  { id: 'kids', label: 'School of Kids (6–18)' },
] as const;

export const FeaturedCoursesSection: React.FC = () => {
  const { locale, t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<(typeof FILTER_TABS)[number]['id']>('all');
  const [courses, setCourses] = useState<CatalogCourse[]>([]);

  useEffect(() => {
    fetch('/api/courses')
      .then((res) => res.json())
      .then((data) => setCourses(Array.isArray(data?.courses) ? data.courses : []))
      .catch(() => setCourses([]));
  }, []);

  const filtered = courses
    .filter((c) => {
      if (activeFilter === 'all') return true;
      if (activeFilter === 'ai') return c.schoolId === 'sch-ai' || c.schoolId === 'sch-ds';
      if (activeFilter === 'cyber') return c.schoolId === 'sch-cyber';
      if (activeFilter === 'dev') return c.schoolId === 'sch-se' || c.schoolId === 'sch-cloud' || c.schoolId === 'sch-net';
      if (activeFilter === 'kids') return c.schoolId === 'sch-kids';
      return true;
    })
    .slice(0, 6);

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            {t('featuredCourses.badge', 'POPULAR COURSES')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            {t('featuredCourses.title', 'Our Popular Online Courses')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            {t(
              'featuredCourses.subtitle',
              'Learn job-ready skills on desktop or mobile in English, Afaan Oromoo, Amharic, or Arabic with verified certificates.'
            )}
          </p>
        </div>

        <Link
          href={`/${locale}/courses`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-900/90 hover:border-[#38BDF8] text-xs font-bold text-white hover:text-[#38BDF8] transition self-start lg:self-auto"
        >
          View All {courses.length} Courses <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
              activeFilter === tab.id
                ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF] shadow-md shadow-[#00C2FF]/20'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-[#00C2FF]/40'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((course) => {
          const origETB = course.originalPriceETB || Math.round(course.priceETB * 1.25);
          const origUSD = course.originalPriceUSD || Math.round(course.priceUSD * 1.25);
          return (
            <div
              key={course.id}
              className="p-6 rounded-3xl bg-gradient-to-b from-slate-900 to-[#07182B] border border-slate-800 hover:border-[#00C2FF]/60 transition-all duration-300 flex flex-col justify-between space-y-5 shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30 truncate">
                    {course.school}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 shrink-0">
                    <Tag className="w-3 h-3" /> 20% Off
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-white leading-snug">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300 pt-1">
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#16E0BD]" /> {course.instructorName}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#00C2FF]" /> {course.duration}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/70 flex items-center gap-1">
                    <Smartphone className="w-3 h-3 text-[#00C2FF]" /> Mobile & PC Ready
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/70 flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#E5A93C]" /> Verified Certificate
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800">
                <div className="flex items-baseline justify-between">
                  <div>
                    <div className="text-lg font-black text-white">
                      {formatCurrency(course.priceETB, 'ETB')}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      ${course.priceUSD} USD
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500 line-through">
                      {formatCurrency(origETB, 'ETB')}
                    </div>
                    <div className="text-[10px] text-slate-500 line-through">
                      ${origUSD} USD
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/${locale}/courses/${course.slug}`}
                    className="py-2.5 px-3 rounded-xl border border-slate-700 hover:border-[#00C2FF] text-slate-200 hover:text-[#00C2FF] text-xs font-bold flex items-center justify-center transition"
                  >
                    Preview
                  </Link>
                  <EnrollCourseButton programId={course.id} label="Enroll Now" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
