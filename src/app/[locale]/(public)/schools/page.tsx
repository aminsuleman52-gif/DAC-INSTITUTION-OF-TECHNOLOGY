'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Cpu,
  ShieldCheck,
  Code2,
  BarChart3,
  Cloud,
  Network,
  Building2,
  Rocket,
  ArrowRight,
  BookOpen,
  X,
  Layers,
  Sparkles,
  Clock,
  DollarSign,
  GraduationCap,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { SchoolData } from '@/types/schools.types';
import { useTranslation } from '@/lib/i18n';

export default function SchoolsDirectoryPage() {
  const { locale } = useTranslation();
  const [selectedSchool, setSelectedSchool] = useState<SchoolData | null>(null);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSchool(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const schoolIcons: Record<string, React.ElementType> = {
    ai: Cpu,
    cybersecurity: ShieldCheck,
    software: Code2,
    'data-science': BarChart3,
    cloud: Cloud,
    networking: Network,
    'digital-transformation': Building2,
    'innovation-entrepreneurship': Rocket,
    languages: Languages,
  };

  const SelectedIcon = selectedSchool
    ? schoolIcons[selectedSchool.slug] || Cpu
    : Cpu;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] text-xs font-semibold border border-[#00C2FF]/20">
          <Sparkles className="w-3.5 h-3.5 text-[#00C2FF]" />
          Academic Excellence & Applied Engineering
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Academic Schools Directory</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Explore specialized curricula designed with corporate partners to guarantee hands-on competence in emerging technology.
          Click any school to explore all specialized categories and certification courses.
        </p>
      </div>

      {/* 9 Academic Schools Grid with Rich Shadow & Hover Effects (Matching User Photo 1) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {SCHOOLS_CATALOG.map((school) => {
          return (
            <div
              key={school.id}
              onClick={() => setSelectedSchool(school)}
              className="p-8 bg-[#091B2E] border border-slate-800 rounded-3xl space-y-5 flex flex-col justify-between shadow-2xl shadow-slate-950/80 hover:shadow-[#00C2FF]/20 hover:border-[#00C2FF] hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-300 cursor-pointer group"
            >
              <div className="space-y-3.5">
                <div>
                  <span className="text-[11px] font-mono font-bold text-[#00C2FF] uppercase tracking-wider block">
                    DEAN: {school.dean.toUpperCase()}
                  </span>
                  <h2 className="text-2xl font-bold text-white group-hover:text-[#00C2FF] transition mt-1.5">
                    {school.title}
                  </h2>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {school.detailedOverview}
                </p>

                {/* Category Tags */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {school.keyPillars.map((p, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-slate-800/90 group-hover:bg-slate-800 text-slate-200 rounded-lg text-xs border border-slate-700/60 group-hover:border-[#00C2FF]/30 transition font-medium"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">
                  {school.programs.length} Specialized Program(s)
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSchool(school);
                  }}
                  className="font-bold text-[#00C2FF] group-hover:text-[#16E0BD] group-hover:translate-x-1 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  View Syllabus <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECOND PAGE: Interactive School Details Modal (Matching User Screenshot 2) */}
      {selectedSchool && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedSchool(null)}
        >
          <div
            className="bg-[#07192C] border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 my-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header (Matching Photo 2) */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#00C2FF]/15 text-[#00C2FF] flex items-center justify-center shadow-lg shadow-[#00C2FF]/20 shrink-0 border border-[#00C2FF]/30">
                  <SelectedIcon className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-[#00C2FF] uppercase tracking-wider block">
                    SPECIALIZED ACADEMIC DIVISION
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight mt-0.5">
                    {selectedSchool.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Faculty Dean: <strong className="text-white font-semibold">{selectedSchool.dean}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSchool(null)}
                className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Section 1: Core Academic Categories & Specializations (Matching Photo 2) */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#061424] border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#00C2FF]/15 text-[#00C2FF] flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Core Academic Categories & Specializations
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      All specialized subject areas taught within this school
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] text-[10px] font-bold border border-[#00C2FF]/30">
                  {selectedSchool.categories?.length || selectedSchool.keyPillars.length} Specializations
                </span>
              </div>

              {/* Numbered Categories Grid (1 - 6) with Tile 1 Active Cyan Border */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(selectedSchool.categories && selectedSchool.categories.length > 0
                  ? selectedSchool.categories
                  : selectedSchool.keyPillars.map((pillar, idx) => ({
                      name: pillar,
                      focus: `Advanced ${pillar} laboratory curriculum & industrial project work.`,
                      tag: `TRACK 0${idx + 1}`,
                    }))
                ).map((cat, idx) => {
                  const isActive = idx === 0;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl transition flex flex-col justify-between space-y-2 group/cat ${
                        isActive
                          ? 'bg-slate-900 border border-[#00C2FF] shadow-lg shadow-[#00C2FF]/15'
                          : 'bg-slate-800/60 border border-slate-700/60 hover:border-[#00C2FF]/60 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-md font-black text-xs flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-[#00C2FF] text-[#0A2540]'
                                : 'bg-slate-700 text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-white text-xs group-hover/cat:text-[#00C2FF] transition">
                            {cat.name}
                          </span>
                        </div>
                        <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 font-semibold">
                          {(cat.tag || `TRACK 0${idx + 1}`).toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug pl-8">
                        {cat.focus}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Academic Mission & Overview (Matching Photo 2) */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block">
                ACADEMIC MISSION & OVERVIEW
              </span>
              <div className="p-5 rounded-2xl bg-[#061424] border border-slate-800">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedSchool.detailedOverview}
                </p>
              </div>
            </div>

            {/* Section 3: Available Certification Programs & Courses (Matching Photo 2) */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 text-[#00C2FF]" />
                <span>AVAILABLE CERTIFICATION PROGRAMS & COURSES</span>
              </div>

              <div className="space-y-3">
                {selectedSchool.programs.map((prog) => (
                  <div
                    key={prog.id}
                    className="p-5 rounded-2xl bg-[#061424] border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-700 transition shadow-lg"
                  >
                    <div className="space-y-1.5 max-w-md">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="font-bold text-white text-sm">{prog.name}</h5>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] text-[10px] font-mono font-bold border border-[#00C2FF]/30">
                          {prog.duration}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-bold border border-emerald-500/30">
                          {prog.priceETB.toLocaleString()} ETB (${prog.priceUSD})
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{prog.description}</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <Link
                        href={`/${locale}/admissions?school=${selectedSchool.id}&program=${prog.id}`}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-black text-xs hover:scale-105 active:scale-95 transition shadow-lg shadow-[#00C2FF]/20 flex items-center gap-1.5"
                      >
                        Enroll in Program <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}