'use client';

import React from 'react';
import Link from 'next/link';
import { Rocket, CheckCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export const InnovationSpotlight: React.FC = () => {
  const { locale, t } = useTranslation();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-5">
          <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
            {t('innovation.badge', 'Startup Incubation')}
          </span>
          <h2 className="text-3xl font-bold text-white">
            {t('innovation.title', 'From Idea to Venture at the DITRI Innovation Hub')}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t('innovation.desc', 'We empower students not just to seek jobs, but to build viable digital companies. Benefit from seed-pitch events, hackathons, and corporate mentorship.')}
          </p>
          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#16E0BD]" />
              <span>{t('innovation.bullet1', 'Prototype development and testing laboratories')}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#16E0BD]" />
              <span>{t('innovation.bullet2', 'Pitch competitions and angel investor networks')}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#16E0BD]" />
              <span>{t('innovation.bullet3', 'Legal, IP, and business commercialization support')}</span>
            </div>
          </div>
          <Link
            href={`/${locale}/innovation-hub`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white font-semibold text-xs transition"
          >
            {t('innovation.cta', 'Apply for Cohort Incubation')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <div className="text-xs font-mono text-[#00C2FF]">
            {t('innovation.cohortsBadge', '/// active_incubation_cohorts')}
          </div>
          <div className="p-4 bg-slate-800/70 rounded-xl border border-slate-700">
            <div className="text-sm font-bold text-white">
              {t('innovation.cohortTitle', 'East Africa Tech Incubator Cohort 1')}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t('innovation.cohortDesc', 'Focusing on FinTech, HealthTech, and AgriTech startups.')}
            </div>
          </div>
          <div className="p-4 bg-slate-800/70 rounded-xl border border-slate-700">
            <div className="text-sm font-bold text-white">
              {t('innovation.hackathonTitle', 'Annual DITRI Hackathon')}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t('innovation.hackathonDesc', '48-hour competitive sprint building applied AI solutions for public service.')}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};