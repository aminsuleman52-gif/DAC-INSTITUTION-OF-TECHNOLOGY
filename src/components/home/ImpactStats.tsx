'use client';

import React from 'react';
import { useTranslation } from '@/lib/i18n';

export const ImpactStats: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto px-4">
      <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 text-center">
        <div className="text-2xl sm:text-3xl font-extrabold text-white">9</div>
        <div className="text-xs text-slate-400 mt-1">{t('hero.stats.schools', 'Specialized Schools')}</div>
      </div>
      <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 text-center">
        <div className="text-2xl sm:text-3xl font-extrabold text-[#00C2FF]">5</div>
        <div className="text-xs text-slate-400 mt-1">{t('hero.stats.research', 'Research Centers')}</div>
      </div>
      <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 text-center">
        <div className="text-2xl sm:text-3xl font-extrabold text-[#16E0BD]">{t('hero.stats.aiFirst', 'AI-First')}</div>
        <div className="text-xs text-slate-400 mt-1">{t('hero.stats.adaptiveLearning', 'Adaptive Learning')}</div>
      </div>
      <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 text-center">
        <div className="text-2xl sm:text-3xl font-extrabold text-white">100%</div>
        <div className="text-xs text-slate-400 mt-1">{t('hero.stats.practicalFocus', 'Practical Focus')}</div>
      </div>
    </div>
  );
};