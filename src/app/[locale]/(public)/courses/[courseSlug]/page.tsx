'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { formatCurrency } from '@/lib/formatters';
import { EnrollCourseButton } from '@/components/courses/EnrollCourseButton';
import { useTranslation } from '@/lib/i18n';

interface CourseDetailView {
  id: string;
  slug: string;
  title: string;
  description: string;
  school: string;
  level: string;
  duration: string;
  priceUSD: number;
  priceETB: number;
}

interface ModuleView {
  id: string;
  moduleNumber: number;
  title: string;
  durationWeeks: number;
  topics: string[];
}

export default function CourseDetailPage() {
  const params = useParams();
  const courseSlug = String(params?.courseSlug || '');
  const { locale } = useTranslation();

  const [program, setProgram] = useState<CourseDetailView | null>(null);
  const [modules, setModules] = useState<ModuleView[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!courseSlug) return;
    fetch(`/api/courses/${encodeURIComponent(courseSlug)}/content`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.course) {
          setProgram(data.course);
          setModules(Array.isArray(data.modules) ? data.modules : []);
        }
      })
      .finally(() => setLoaded(true));
  }, [courseSlug]);

  if (!loaded) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-xs text-slate-400">Loading course...</div>;
  }

  if (!program) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Course Not Found</h1>
        <Link href={`/${locale}/courses`} className="text-xs text-[#00C2FF] underline">
          Back to Courses Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
          {program.level} Track • {program.duration}
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{program.title}</h1>
        <p className="text-base text-slate-300 leading-relaxed">{program.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
            <h2 className="text-base font-bold text-white">Curriculum Modules</h2>
            {modules.length === 0 ? (
              <p className="text-xs text-slate-400">Curriculum modules are being finalized by the instructor.</p>
            ) : (
              <div className="space-y-3">
                {modules.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 space-y-2 text-xs"
                  >
                    <div className="flex justify-between font-bold text-white">
                      <span>
                        Module {m.moduleNumber}: {m.title}
                      </span>
                      <span className="text-[#16E0BD]">{m.durationWeeks} Weeks</span>
                    </div>
                    {Array.isArray(m.topics) && m.topics.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {m.topics.map((t, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[11px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-[#0A2540] border border-slate-800 rounded-2xl space-y-4">
            <div className="text-xs uppercase font-bold text-[#00C2FF]">Tuition Fee</div>
            <div className="text-2xl font-extrabold text-white">
              {formatCurrency(program.priceUSD, 'USD')} / {formatCurrency(program.priceETB, 'ETB')}
            </div>
            <p className="text-xs text-slate-400">
              Accepted via Telebirr, CBE Birr, Awash Bank, or International Card. Instant LMS access upon payment confirmation.
            </p>
            <EnrollCourseButton programId={program.id} label="Enroll & Pay Now" />
          </div>
        </div>
      </div>
    </div>
  );
}
