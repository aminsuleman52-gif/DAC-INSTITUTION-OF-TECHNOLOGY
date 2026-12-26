'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ShieldCheck, ArrowRight, Cpu, Gamepad2, Code2, Rocket } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const AGE_DIVISIONS = [
  {
    title: 'Little Explorers',
    age: 'Ages 6–8',
    fee: '4,000–5,000 ETB/mo',
    focus: 'Play-based logic, patterns, creative STEM, simple construction & digital awareness.',
    icon: Gamepad2,
    accent: 'text-[#00C2FF] bg-[#00C2FF]/10 border-[#00C2FF]/30',
  },
  {
    title: 'Young Creators',
    age: 'Ages 8–10',
    fee: '4,500–5,500 ETB/mo',
    focus: 'Computer fundamentals, Scratch game design, robotics foundations & online safety.',
    icon: Sparkles,
    accent: 'text-[#16E0BD] bg-[#16E0BD]/10 border-[#16E0BD]/30',
  },
  {
    title: 'Junior Innovators',
    age: 'Ages 10–14',
    fee: '5,500–6,500 ETB/mo',
    focus: 'Python, web dev, Arduino robotics, AI concepts, 3D design, IoT & cyber basics.',
    icon: Cpu,
    accent: 'text-[#E5A93C] bg-[#E5A93C]/10 border-[#E5A93C]/30',
  },
  {
    title: 'Future Tech Leaders',
    age: 'Ages 15–18',
    fee: '6,000–8,000 ETB/mo',
    focus: 'Advanced Python, full-stack dev, AI apps, data science, cybersecurity & startups.',
    icon: Code2,
    accent: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  },
];

export const SchoolOfKidsSpotlight: React.FC = () => {
  const { locale, t } = useTranslation();

  return (
    <section className="rounded-3xl bg-gradient-to-br from-[#0A2540] via-slate-900 to-[#07172B] border border-[#00C2FF]/25 p-7 sm:p-10 space-y-8 shadow-2xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-bold border border-[#16E0BD]/30">
            <Rocket className="w-3.5 h-3.5" />
            {t('kidsAcademy.badge', 'School of Kids • Ages 6–18 • Learn. Create. Innovate. Lead.')}
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            {t('kidsAcademy.title', 'Future Innovators Academy for Ages 6–18')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t(
              'kidsAcademy.subtitle',
              'Safe, parent-verified hybrid instruction in AI literacy, coding, robotics, cybersecurity, and entrepreneurship—delivered in English, Afaan Oromoo, Amharic, and Arabic.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href={`/${locale}/parent`}
            className="px-5 py-3 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#16E0BD] text-white text-xs font-bold flex items-center gap-2 transition"
          >
            <ShieldCheck className="w-4 h-4 text-[#16E0BD]" /> Parent Portal
          </Link>
          <Link
            href={`/${locale}/school-of-kids`}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] text-xs font-black flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 transition"
          >
            Explore Kids Academy <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {AGE_DIVISIONS.map((div) => {
          const Icon = div.icon;
          return (
            <Link
              key={div.title}
              href={`/${locale}/school-of-kids`}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-[#00C2FF]/50 transition space-y-3 group"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${div.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
                  {div.age}
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-white group-hover:text-[#00C2FF] transition">
                  {div.title}
                </h3>
                <div className="text-[11px] font-semibold text-[#16E0BD] mt-0.5">{div.fee}</div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{div.focus}</p>
            </Link>
          );
        })}
      </div>

      <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <span className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Strict Child Safeguarding • Parental Consent Required • Holiday Camps (3,000–6,000 ETB) & School STEM Clubs
        </span>
        <Link href={`/${locale}/school-of-kids`} className="text-[#00C2FF] font-bold hover:underline">
          Register Child / Request Consent Form →
        </Link>
      </div>
    </section>
  );
};
