import React from 'react';
import Link from 'next/link';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { Clock, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';

export default function CoursesMarketplacePage() {
  const allPrograms = SCHOOLS_CATALOG.flatMap((school) =>
    school.programs.map((prog) => ({ ...prog, schoolTitle: school.title, schoolSlug: school.slug }))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Course Marketplace</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Enroll in accredited industry tracks and hands-on laboratory courses. Flexible payment accepted in ETB (Telebirr/CBE) or USD.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {allPrograms.map((prog) => (
          <div key={prog.id} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-mono text-[#00C2FF] uppercase tracking-wider">{prog.schoolTitle}</span>
              <h3 className="text-base font-bold text-white mt-1">{prog.name}</h3>
              <p className="text-xs text-slate-400 mt-2 line-clamp-3">{prog.description}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {prog.duration}</span>
                <span className="font-bold text-white">{formatCurrency(prog.priceUSD, 'USD')} / {formatCurrency(prog.priceETB, 'ETB')}</span>
              </div>
              <Link
                href="/admissions"
                className="w-full py-2.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition hover:brightness-105"
              >
                Enroll Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}