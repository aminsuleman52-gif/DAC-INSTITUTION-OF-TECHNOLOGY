'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { useBandwidthDetect } from '@/hooks/useBandwidthDetect';
import { useTranslation } from '@/lib/i18n';

export const HeroSection: React.FC = () => {
  const { isLowBandwidth } = useBandwidthDetect();
  const { locale, t } = useTranslation();

  return (
    <section className="relative overflow-hidden pt-10 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-[#0A2540] via-[#07192d] to-[#061322]">
      {/* Ambient radial lighting */}
      <div className="absolute top-1/4 right-1/4 w-[600px] h-[500px] bg-gradient-to-br from-[#00C2FF]/15 via-[#16E0BD]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-[#E5A93C]/10 via-[#00C2FF]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Low-bandwidth Notification Banner (Matching Photo 3) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-2 text-xs text-amber-300 max-w-2xl">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>{t('hero.lowBandwidth', 'Low-bandwidth network detected. High-resolution media disabled to conserve data.')}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Side: Headline & Content (Matching Photo 3) */}
          <div className="lg:col-span-7 space-y-6 text-left order-2 lg:order-1">
            
            {/* Top Pill Badge (Matching Photo 3) */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-[#00C2FF] text-xs font-semibold shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-[#00C2FF]" />
              <span>{t('hero.badge', "Building Africa's Next Generation of Technology Leaders")}</span>
            </div>

            {/* Main Institution Title (Matching Photo 3: Pure Gradient Typography, No Mini Logo) */}
            <div className="space-y-1">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] to-[#16E0BD]">
                  {t('common.instituteNameShort', 'DAC INSTITUTE')}
                </span>
              </h1>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#E5A93C] via-[#F59E0B] to-[#FCD34D] tracking-wide mt-1">
                {t('common.instituteSub', 'OF TECHNOLOGY, RESEARCH AND INNOVATION')}
              </h2>
            </div>

            {/* Mission Description */}
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl">
              {t('hero.description', 'Empowering students, professionals, researchers, and enterprises with hands-on technology education, applied AI laboratories, and startup incubation.')}
            </p>

            {/* Action Buttons (Matching Photo 3) */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-3">
              <Link
                href={`/${locale}/courses`}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#00C2FF]/30 hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
              >
                {t('hero.ctaExplore', 'Explore Programs')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/${locale}/admissions`}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:border-[#00C2FF] text-[#00C2FF] font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                {t('common.applyNow', 'Apply Now')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>

          {/* Right Side: Big Glowing Official Seal (Matching Photo 3) */}
          <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div className="relative group cursor-pointer">
              
              {/* Outer ambient multi-color backlight glow */}
              <div className="absolute -inset-6 bg-gradient-to-tr from-[#00C2FF]/30 via-[#16E0BD]/20 to-[#E5A93C]/30 rounded-full blur-3xl opacity-70 group-hover:opacity-100 transition-all duration-700 pointer-events-none" />
              
              {/* Logo Frame with 3D Drop Shadow matching Photo 3 */}
              <div className="relative rounded-full p-2.5 bg-[#061424]/90 backdrop-blur-md border-2 border-[#00C2FF]/60 shadow-[0_0_50px_rgba(0,194,255,0.35)] transition-all duration-500 group-hover:border-[#00C2FF] group-hover:scale-105">
                <img
                  src="/branding/dac-logo.png"
                  alt="DAC Institute of Technology, Research and Innovation"
                  className="w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 object-contain rounded-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)]"
                />
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};