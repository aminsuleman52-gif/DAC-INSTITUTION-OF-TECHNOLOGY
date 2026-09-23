import React from 'react';
import Link from 'next/link';
import { Building2, Clock, ArrowRight } from 'lucide-react';
import { SCHOOLS_CATALOG } from '@/lib/constants';

export default function DigitalTransformationSchoolPage() {
  const school = SCHOOLS_CATALOG.find((s) => s.slug === 'digital-transformation')!;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/30 text-xs font-semibold">
          <Building2 className="w-3.5 h-3.5" /> School of Digital Transformation
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{school.title}</h1>
        <p className="text-base text-slate-300 leading-relaxed">{school.detailedOverview}</p>
      </div>

      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl">
        <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Enterprise Architecture & Strategy</h2>
        <div className="flex flex-wrap gap-2.5">
          {school.keyPillars.map((pillar, i) => (
            <span key={i} className="px-3 py-1.5 bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs">
              {pillar}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Programs & Specializations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {school.programs.map((prog) => (
            <div key={prog.id} className="p-6 bg-[#0A2540]/60 border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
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
              </div>

              <Link
                href="/admissions"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl"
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