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
  X,
  Clock,
  FlaskConical,
  GraduationCap,
  Sparkles,
  Layers,
  DollarSign,
  CheckCircle2,
  Tag,
  ChevronRight,
  Languages,
} from 'lucide-react';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { SchoolData } from '@/types/schools.types';
import { useTranslation } from '@/lib/i18n';

export const SchoolsGrid: React.FC = () => {
  const { locale, t } = useTranslation();
  const [selectedSchool, setSelectedSchool] = useState<SchoolData | null>(null);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number | null>(null);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedSchool(null);
      }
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

  const slugToKey: Record<string, string> = {
    ai: 'ai',
    cybersecurity: 'cybersecurity',
    software: 'software',
    'data-science': 'dataScience',
    cloud: 'cloud',
    networking: 'networking',
    'digital-transformation': 'digitalTransformation',
    'innovation-entrepreneurship': 'innovationEntrepreneurship',
    languages: 'languages',
  };

  const handleOpenSchool = (school: SchoolData) => {
    setSelectedSchool(school);
    setActiveCategoryIndex(0);
  };

  const SelectedIcon = selectedSchool ? (schoolIcons[selectedSchool.slug] || Cpu) : Cpu;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] text-xs font-semibold border border-[#00C2FF]/20">
          <Sparkles className="w-3.5 h-3.5 text-[#00C2FF]" />
          Academic Excellence & Applied Engineering
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white">
          {t('schools.title', `${SCHOOLS_CATALOG.length} Specialized Academic Schools`)}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Click any school to explore all specialized categories, active certification tracks, research labs, and apply immediately.
        </p>
      </div>

      {/* 9 Academic Schools Grid - Clean, Highly Responsive Cards with Deep Shadows & Hover */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {SCHOOLS_CATALOG.map((school) => {
          const Icon = schoolIcons[school.slug] || Cpu;
          const key = slugToKey[school.slug];
          const schoolTitle = key ? t(`schools.${key}.title`, school.title) : school.title;
          const schoolDesc = key ? t(`schools.${key}.desc`, school.shortDesc) : school.shortDesc;

          return (
            <div
              key={school.id}
              onClick={() => handleOpenSchool(school)}
              className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#0A2540]/90 via-slate-900 to-[#061322] border border-slate-800 shadow-xl shadow-slate-950/60 hover:border-[#00C2FF] hover:shadow-2xl hover:shadow-[#00C2FF]/25 hover:-translate-y-2 active:scale-[0.98] transition-all duration-300 cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 text-[#00C2FF] group-hover:bg-[#00C2FF] group-hover:text-[#0A2540] flex items-center justify-center transition-all duration-300 shadow-md">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700">
                    {school.keyPillars.length} Categories
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-white group-hover:text-[#00C2FF] transition mb-2 leading-snug">
                    {schoolTitle}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {schoolDesc}
                  </p>
                </div>

                {/* Display All Categories on the Card */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#00C2FF]" />
                    <span>Specialized Categories:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {school.keyPillars.map((pillar) => (
                      <span
                        key={pillar}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60 group-hover:border-[#00C2FF]/40 group-hover:text-white transition"
                      >
                        {pillar}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Touch Response CTA */}
              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400 group-hover:text-white transition text-[11px]">
                  Click to Explore Categories
                </span>
                <span className="text-[#16E0BD] group-hover:translate-x-1 transition-transform flex items-center gap-1 text-[11px]">
                  View <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive School Preview Modal with Prominent Categories */}
      {selectedSchool && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedSchool(null)}
        >
          <div
            className="bg-[#08192c] border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 my-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#00C2FF]/15 text-[#00C2FF] flex items-center justify-center shadow-lg shadow-[#00C2FF]/10 shrink-0">
                  <SelectedIcon className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#16E0BD] uppercase tracking-wider block">
                    Specialized Academic Division
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                    {selectedSchool.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Faculty Dean: <strong className="text-slate-300">{selectedSchool.dean}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSchool(null)}
                className="p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* PROMINENT CATEGORIES BREAKDOWN SECTION */}
            <div className="space-y-3 bg-gradient-to-br from-slate-900 via-[#0A2540]/60 to-slate-900 p-5 sm:p-6 rounded-2xl border border-[#00C2FF]/30 shadow-xl shadow-[#00C2FF]/5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-[#00C2FF]/20 text-[#00C2FF]">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">
                      Core Academic Categories & Specializations
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      All specialized subject areas taught within this school
                    </p>
                  </div>
                </div>
                <span className="self-start sm:self-auto text-[10px] font-bold px-3 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30">
                  {(selectedSchool.categories || selectedSchool.keyPillars).length} Specialization Tracks
                </span>
              </div>

              {/* Grid of Categories */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(selectedSchool.categories || selectedSchool.keyPillars.map((p) => ({
                  name: p,
                  focus: 'Applied curriculum, enterprise simulations & hands-on laboratory modules',
                  tag: 'Core Track',
                }))).map((cat, idx) => {
                  const isSelected = activeCategoryIndex === idx;
                  return (
                    <div
                      key={cat.name}
                      onClick={() => setActiveCategoryIndex(idx)}
                      className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? 'bg-[#0A2540] border-[#00C2FF] shadow-md shadow-[#00C2FF]/20 scale-[1.01]'
                          : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-[#00C2FF]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 transition ${
                              isSelected
                                ? 'bg-[#00C2FF] text-[#0A2540]'
                                : 'bg-slate-700 text-[#00C2FF]'
                            }`}
                          >
                            {idx + 1}
                          </div>
                          <h5 className="text-xs font-bold text-white leading-snug">
                            {cat.name}
                          </h5>
                        </div>
                        {cat.tag && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900/90 text-slate-300 border border-slate-700 shrink-0">
                            {cat.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed pl-8">
                        {cat.focus}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* School Overview */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Academic Mission & Overview
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
                {selectedSchool.detailedOverview}
              </p>
            </div>

            {/* Featured Courses / Programs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-[#00C2FF]" />
                Available Certification Programs & Courses
              </h4>
              <div className="space-y-3">
                {selectedSchool.programs.map((prog) => (
                  <div
                    key={prog.id}
                    className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h5 className="font-bold text-sm text-white">{prog.name}</h5>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] font-mono text-[11px] font-bold">
                          {prog.duration}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[11px] font-bold">
                          {prog.priceETB.toLocaleString()} ETB (${prog.priceUSD})
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {prog.description}
                    </p>
                    {prog.modules && prog.modules.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1 text-[10px] text-slate-400">
                        <span className="font-semibold text-slate-300">Modules:</span>
                        {prog.modules.map((m) => (
                          <span key={m.id} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {m.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Dedicated Laboratories & Clusters */}
            {selectedSchool.labs && selectedSchool.labs.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4" />
                  Dedicated Research Laboratories
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedSchool.labs.map((lab) => (
                    <span
                      key={lab}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16E0BD]" /> {lab}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <Link
                href={`/${locale}/schools/${selectedSchool.slug}`}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                View Full School Syllabus <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href={`/${locale}/admissions`}
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition"
              >
                Apply for this School <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};