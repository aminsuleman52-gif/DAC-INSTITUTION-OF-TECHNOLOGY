'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useBandwidthDetect } from '@/hooks/useBandwidthDetect';
import { useTranslation } from '@/lib/i18n';

export const HeroSection: React.FC = () => {
  const { isLowBandwidth } = useBandwidthDetect();
  const { locale, t } = useTranslation();

  return (
    <section
      className="dac-hero-section relative overflow-hidden pt-10 pb-20 lg:pt-16 lg:pb-24 bg-[#050D1E]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(59, 130, 246, 0.2) 1px, transparent 1px), radial-gradient(ellipse at 70% 45%, rgba(37, 99, 235, 0.18), transparent 60%)',
        backgroundSize: '26px 26px, 100% 100%',
      }}
    >
      {/* Low-bandwidth indicator shown strictly when needed */}
      {isLowBandwidth && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-2 text-xs text-amber-300 max-w-2xl">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>
              {t(
                'hero.lowBandwidth',
                'Low-bandwidth network detected. High-resolution media disabled to conserve data.'
              )}
            </span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Clean Editorial Headline, Value Pills & Dual CTAs */}
          <div className="lg:col-span-7 space-y-7 text-left order-2 lg:order-1">
            {/* Small Glowing Dot Pill Badge */}
            <div className="dac-hero-pill inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0E1E3C]/90 border border-blue-400/25 text-blue-200 text-xs font-semibold shadow-lg">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6] shadow-[0_0_8px_#3B82F6]" />
              <span>{t('hero.pill', 'Your Future is One Skill Away')}</span>
            </div>

            {/* Crisp High-Contrast 3-Line Display Heading */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-black text-white leading-[1.06] tracking-tight">
                {t('hero.headlineLine1', 'Learn Technology')}
                <br />
                {t('hero.headlineLine2', 'Skills in your')}
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#38BDF8] via-[#16E0BD] to-[#3B82F6]">
                  {t('hero.headlineLine3', 'language')}
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                {t(
                  'hero.description',
                  'DAC Institute of Technology, Research & Innovation — Empowering students, professionals, and youth (ages 6–18) with AI, Cybersecurity, Full-Stack Engineering, and startup incubation.'
                )}
              </p>
            </div>

            {/* 3 Clean Checkmark Pills (Matching Reference Image) */}
            <div className="flex flex-wrap gap-3">
              <span className="dac-hero-chip inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />
                {t('hero.chip1', 'Gain Job-ready Skills')}
              </span>
              <span className="dac-hero-chip inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#16E0BD]" />
                {t('hero.chip2', 'Get Certified')}
              </span>
              <span className="dac-hero-chip inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#60A5FA]" />
                {t('hero.chip3', 'EN • Afaan Oromoo • አማርኛ • العربية')}
              </span>
            </div>

            {/* Primary White Button + Glass Outline Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Link
                href={`/${locale}/student/courses`}
                className="dac-hero-primary-btn px-7 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-black/30 hover:scale-[1.02] active:scale-95 transition"
              >
                {t('hero.startLearning', 'Start Learning')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/${locale}/courses`}
                className="dac-hero-secondary-btn px-7 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-[#38BDF8]/60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                {t('hero.ourCourses', 'Our Courses')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Halftone Dot-Matrix Circle Portal + New DAC Circuit Logo */}
          <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
              {/* Outer Thin Orbital Rings (Matching Reference Style) */}
              <div className="absolute inset-0 rounded-full border border-blue-400/15" />
              <div className="absolute -inset-5 rounded-full border border-dashed border-blue-400/15" />

              {/* Halftone Blue Dot Circle Backdrop */}
              <div
                className="absolute inset-3 rounded-full shadow-[0_0_80px_rgba(37,99,235,0.35)]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(59, 130, 246, 0.85) 2.2px, transparent 2.8px)',
                  backgroundSize: '14px 14px',
                  maskImage: 'radial-gradient(circle, black 55%, transparent 72%)',
                  WebkitMaskImage: 'radial-gradient(circle, black 55%, transparent 72%)',
                }}
              />

              {/* Central Brand Showcase Card with New Horizontal DAC Circuit Logo */}
              <div className="dac-dark-logo-card relative z-10 w-[88%] rounded-3xl bg-black/95 border border-emerald-400/35 p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
                <img
                  src="/branding/dac-logo.png"
                  alt="DAC Institute of Technology, Research and Innovation"
                  className="w-full h-auto object-contain rounded-xl"
                />
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
                  <span className="font-semibold text-[#16E0BD]">10 Academic Schools</span>
                  <span className="text-slate-400">Mobile &amp; PC LMS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
