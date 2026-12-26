'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Search,
  Smartphone,
  Award,
  UserCheck,
  Tag,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';
import { useTranslation } from '@/lib/i18n';
import { EnrollCourseButton } from '@/components/courses/EnrollCourseButton';
import { CYBERSECURITY_BLUEPRINT } from '@/lib/constants';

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

const TRACK_FILTERS = [
  { id: 'all', label: 'All Tracks' },
  { id: 'kids', label: 'School of Kids (6–18)' },
  { id: 'cyber', label: 'Cybersecurity' },
  { id: 'ai', label: 'AI & Data' },
  { id: 'dev', label: 'Software, Cloud & Net' },
  { id: 'biz', label: 'Innovation & Languages' },
] as const;

type TrackFilterId = (typeof TRACK_FILTERS)[number]['id'];

export default function CoursesMarketplacePage() {
  const { locale, t } = useTranslation();
  const [programs, setPrograms] = useState<CatalogCourse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTrack, setActiveTrack] = useState<TrackFilterId>('all');

  useEffect(() => {
    fetch('/api/courses')
      .then((res) => res.json())
      .then((data) => setPrograms(Array.isArray(data?.courses) ? data.courses : []))
      .catch(() => setPrograms([]));
  }, []);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return programs.filter((course) => {
      const matchesTrack =
        activeTrack === 'all' ||
        (activeTrack === 'kids' && course.schoolId === 'sch-kids') ||
        (activeTrack === 'cyber' && course.schoolId === 'sch-cyber') ||
        (activeTrack === 'ai' && (course.schoolId === 'sch-ai' || course.schoolId === 'sch-ds')) ||
        (activeTrack === 'dev' &&
          (course.schoolId === 'sch-se' || course.schoolId === 'sch-cloud' || course.schoolId === 'sch-net')) ||
        (activeTrack === 'biz' &&
          (course.schoolId === 'sch-dt' || course.schoolId === 'sch-ie' || course.schoolId === 'sch-lang'));

      if (!matchesTrack) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.school.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructorName.toLowerCase().includes(q)
      );
    });
  }, [programs, searchQuery, activeTrack]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            {t('navbar.courses', 'Courses Marketplace')}
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            Executive Bootcamps, Cyber Labs &amp; Youth Academies
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Learn practical, career-aligned technology skills on Mobile &amp; PC in English, Afaan Oromoo, Amharic, or Arabic with verified certificates.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses, tracks, or instructors..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00C2FF]"
          />
        </div>
      </div>

      {/* Track Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {TRACK_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTrack(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
                activeTrack === tab.id
                  ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF] shadow-md shadow-[#00C2FF]/20'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-[#00C2FF]/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Showing <span className="font-bold text-white">{filteredPrograms.length}</span> of {programs.length} published courses
        </div>
      </div>

      {/* Course Grid */}
      {filteredPrograms.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/70 border border-slate-800 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No courses matched your filter</h3>
          <p className="text-xs text-slate-400">Try clearing your search or selecting All Tracks.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveTrack('all');
            }}
            className="px-4 py-2 rounded-xl bg-[#00C2FF] text-[#0A2540] text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrograms.map((course) => {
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
                      <Tag className="w-3 h-3" /> {course.badge || '20% Off'}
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
                    {course.mobileFriendly !== false && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/70 flex items-center gap-1">
                        <Smartphone className="w-3 h-3 text-[#00C2FF]" /> Mobile &amp; PC Ready
                      </span>
                    )}
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/70 flex items-center gap-1">
                      <Award className="w-3 h-3 text-[#E5A93C]" /> Verified Certificate
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/70">
                      {course.mode} • {course.level}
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
      )}

      {/* Cybersecurity Range Governance & Age Pathways Blueprint Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" /> Authorized Cyber Range Charter
          </div>
          <h3 className="text-lg font-bold text-white">Safe, Isolated Security Practice Standards</h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {CYBERSECURITY_BLUEPRINT.cyberRangeRules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16E0BD] mt-1.5 shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0A2540] to-slate-900 border border-[#00C2FF]/30 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider">
              Ages 6–18 • Future Innovators Academy
            </span>
            <h3 className="text-lg font-bold text-white">Looking for School of Kids &amp; Parent Portal?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Explore age-grouped STEM, Robotics, Scratch, Python, and Cyber-Safety divisions for Ages 6–18 with verified guardian consent and monthly ETB plans.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/school-of-kids`}
              className="px-4 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] text-xs font-bold hover:opacity-90 transition"
            >
              Explore School of Kids
            </Link>
            <Link
              href={`/${locale}/parent`}
              className="px-4 py-2.5 rounded-xl border border-slate-700 hover:border-[#00C2FF] text-white text-xs font-bold transition"
            >
              Open Parent Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
