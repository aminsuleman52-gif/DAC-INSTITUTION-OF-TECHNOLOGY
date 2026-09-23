'use client';

import React from 'react';
import { Target, Compass, Globe2, Cpu, ShieldCheck, Microscope, Lightbulb } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Intro */}
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider">
          {t('about.overview', 'Institutional Overview')}
        </span>
        <h1 className="text-4xl font-extrabold text-white">
          {t('common.instituteName', 'DAC Institute of Technology, Research and Innovation')}
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          {t('about.founderText', 'Founded by Mohammedamin Abadiga, DAC Institute exists to bridge the divide between theoretical academic education and market-ready industry skills across Africa.')}
        </p>
      </div>

      {/* Vision & Mission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 bg-[#0A2540]/60 border border-slate-800 rounded-2xl space-y-4">
          <div className="w-10 h-10 rounded-xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-white">{t('about.vision', 'Our Vision')}</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t('about.visionDesc', 'We envision an Africa where every young person has access to world-class technology education, practical innovation skills, and the capacity to build transformative digital solutions.')}
          </p>
        </div>

        <div className="p-8 bg-[#0A2540]/60 border border-slate-800 rounded-2xl space-y-4">
          <div className="w-10 h-10 rounded-xl bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-white">{t('about.mission', 'Our Mission')}</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t('about.missionDesc', 'Deliver accessible, industry-driven tech education combining academic rigor with real-world laboratory experience, applied research, and startup incubation.')}
          </p>
        </div>
      </div>

      {/* Leadership & Strategic Pillars */}
      <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white">{t('about.pillarsTitle', 'Strategic Pillars')}</h2>
          <p className="text-xs text-slate-400 mt-1">{t('about.pillarsDesc', 'Core institutional directions driving digital excellence and technical leadership.')}</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {/* 1. Transformation */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-[#E5A93C]/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#E5A93C]/10 text-[#E5A93C] flex items-center justify-center mb-1">
              <Globe2 className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm text-[#E5A93C]">{t('about.pillar1Title', '1. Transformation')}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{t('about.pillar1Desc', 'Upskilling private and public sector institutions to thrive in the expanding digital economy.')}</p>
          </div>

          {/* 2. AI (Artificial Intelligence) */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-[#A855F7]/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#A855F7]/10 text-[#A855F7] flex items-center justify-center mb-1">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm text-[#A855F7]">{t('about.pillar2Title', '2. AI (Artificial Intelligence)')}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{t('about.pillar2Desc', 'Advancing applied machine learning, computer vision, and vernacular language AI models.')}</p>
          </div>

          {/* 3. Cybersecurity */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-[#38BDF8]/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/10 text-[#38BDF8] flex items-center justify-center mb-1">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm text-[#38BDF8]">{t('about.pillar3Title', '3. Cybersecurity')}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{t('about.pillar3Desc', 'Defending critical digital infrastructure via ethical hacking labs, SOC defense, and digital forensics.')}</p>
          </div>

          {/* 4. Research */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-[#00C2FF]/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center mb-1">
              <Microscope className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm text-[#00C2FF]">{t('about.pillar4Title', '4. Research')}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{t('about.pillar4Desc', 'Contextual models and applied lab discovery addressing agricultural, health, and security needs.')}</p>
          </div>

          {/* 5. Innovation */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-[#16E0BD]/40 transition-all">
            <div className="w-8 h-8 rounded-lg bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center mb-1">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm text-[#16E0BD]">{t('about.pillar5Title', '5. Innovation')}</div>
            <p className="text-xs text-slate-400 leading-relaxed">{t('about.pillar5Desc', 'Incubating student prototypes into investment-ready, revenue-generating software startups.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}