import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { formatCurrency } from '@/lib/formatters';
import { Clock, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface Props {
  params: { courseSlug: string };
}

export default function CourseDetailPage({ params }: Props) {
  const allPrograms = SCHOOLS_CATALOG.flatMap((s) => s.programs);
  const program = allPrograms.find((p) => p.slug === params.courseSlug);

  if (!program) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">{program.level} Track</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{program.name}</h1>
        <p className="text-base text-slate-300 leading-relaxed">{program.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white">Curriculum Modules</h2>
            <div className="space-y-3">
              {program.modules.map((m) => (
                <div key={m.id} className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-white">
                    <span>Module {m.moduleNumber}: {m.title}</span>
                    <span className="text-[#16E0BD]">{m.durationWeeks} Weeks</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.topics.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[11px]">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-[#0A2540] border border-slate-800 rounded-2xl space-y-4">
            <div className="text-2xl font-extrabold text-white">
              {formatCurrency(program.priceUSD, 'USD')} / {formatCurrency(program.priceETB, 'ETB')}
            </div>
            <p className="text-xs text-slate-400">Accepted via Telebirr, CBE Birr, or International Card.</p>
            <Link
              href="/admissions"
              className="w-full py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
            >
              Enroll in Program <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}