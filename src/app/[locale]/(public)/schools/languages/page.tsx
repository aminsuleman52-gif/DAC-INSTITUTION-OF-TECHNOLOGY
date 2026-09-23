'use client';

import React from 'react';
import Link from 'next/link';
import { Languages, CheckCircle2, Clock, ArrowRight, Globe2, BookOpen, Layers } from 'lucide-react';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { useTranslation } from '@/lib/i18n';

export default function LanguagesSchoolPage() {
  const { locale } = useTranslation();
  const school = SCHOOLS_CATALOG.find((s) => s.slug === 'languages') || SCHOOLS_CATALOG[SCHOOLS_CATALOG.length - 1];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] border border-[#16E0BD]/30 text-xs font-semibold">
          <Languages className="w-3.5 h-3.5" /> School of Languages & Global Communication
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{school.title}</h1>
        <p className="text-base text-slate-300 leading-relaxed">{school.detailedOverview}</p>
      </div>

      {/* 4 Core Focused Languages Banner */}
      <div className="p-6 bg-gradient-to-r from-[#0A2540] to-slate-900 border border-slate-800 rounded-3xl space-y-3 shadow-xl">
        <h2 className="text-sm font-bold text-[#00C2FF] uppercase tracking-wider flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-[#00C2FF]" /> 4 Core Strategic Language Divisions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-2xl">
            <span className="text-xs font-mono text-[#00C2FF] font-bold block mb-1">01 • Regional Heritage</span>
            <h3 className="text-base font-bold text-white">Afaan Oromoo</h3>
            <p className="text-xs text-slate-400 mt-1">Qubee orthography, grammatical analysis, professional literature & media.</p>
          </div>
          <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-2xl">
            <span className="text-xs font-mono text-[#16E0BD] font-bold block mb-1">02 • National Script</span>
            <h3 className="text-base font-bold text-white">Amharic (Afan Amaranya)</h3>
            <p className="text-xs text-slate-400 mt-1">Ethiopic Geʽez script, public administration correspondence & translation.</p>
          </div>
          <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-2xl">
            <span className="text-xs font-mono text-[#E5A93C] font-bold block mb-1">03 • Global Business</span>
            <h3 className="text-base font-bold text-white">English Language</h3>
            <p className="text-xs text-slate-400 mt-1">International tech documentation, academic publishing & executive fluency.</p>
          </div>
          <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-2xl">
            <span className="text-xs font-mono text-emerald-400 font-bold block mb-1">04 • MENA Trade</span>
            <h3 className="text-base font-bold text-white">Arabic Language</h3>
            <p className="text-xs text-slate-400 mt-1">Modern Standard Arabic, Middle East commercial treaties & trade diplomacy.</p>
          </div>
        </div>
      </div>

      {/* Curriculum Pillars */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
        <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#00C2FF]" /> Curriculum Pillars & Competencies
        </h2>
        <div className="flex flex-wrap gap-2.5">
          {school.keyPillars.map((pillar, i) => (
            <span key={i} className="px-3 py-1.5 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs">
              {pillar}
            </span>
          ))}
        </div>
      </div>

      {/* Programs & Specializations */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#16E0BD]" /> Programs & Specializations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {school.programs.map((prog) => (
            <div key={prog.id} className="p-6 bg-[#0A2540]/60 border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#00C2FF] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {prog.duration}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-800 text-[#16E0BD] rounded-full border border-slate-700">
                    {prog.level}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{prog.name}</h3>
                <p className="text-xs text-slate-400 mt-2">{prog.description}</p>
                <div className="mt-3 font-mono font-bold text-sm text-emerald-400">
                  {prog.priceETB.toLocaleString()} ETB (${prog.priceUSD} USD)
                </div>
              </div>

              <Link
                href={`/${locale}/admissions?school=${school.id}&program=${prog.id}`}
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl hover:scale-105 active:scale-95 transition shadow-lg shadow-[#00C2FF]/20"
              >
                Apply for Program <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
