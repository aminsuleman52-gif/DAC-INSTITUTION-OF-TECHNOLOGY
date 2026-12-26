'use client';

import React from 'react';
import { Star, Quote, BookOpenCheck, CreditCard, Laptop, Award } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const STEPS = [
  {
    num: '01',
    title: 'Choose Your Track or Age Group',
    desc: 'Select from 10 specialized schools including Adult Career Bootcamps and School of Kids (Ages 6–18).',
    icon: BookOpenCheck,
  },
  {
    num: '02',
    title: 'Enroll & Pay Locally or Globally',
    desc: 'Pay seamlessly via Telebirr, CBE Birr, Awash Bank, or USD Card with instant itemized receipts.',
    icon: CreditCard,
  },
  {
    num: '03',
    title: 'Learn on Mobile or PC + AI Tutor',
    desc: 'Watch adaptive lessons, complete isolated lab exercises, take exams, and get 24/7 AI tutoring.',
    icon: Laptop,
  },
  {
    num: '04',
    title: 'Graduate with Verified Credentials',
    desc: 'Earn portfolio capstones and verifiable institutional certificates authenticated via serial ID.',
    icon: Award,
  },
];

const TESTIMONIALS = [
  {
    name: 'Gemechu Girma',
    role: 'Full-Stack & AI Student • Addis Ababa',
    quote: 'Learning complex cloud and AI systems with explanations in Afaan Oromoo and English made everything click immediately. The interactive labs and AI tutor helped me build my first real project.',
    rating: 5,
  },
  {
    name: 'Tigist Hailu',
    role: 'Parent of Junior Innovator (Age 12)',
    quote: 'The School of Kids program gave my son safe, structured guidance in Python and Arduino robotics. Having parent visibility over attendance and safeguarding gave our family complete peace of mind.',
    rating: 5,
  },
  {
    name: 'Mohammedamin Nur',
    role: 'Cybersecurity & SOC Fellow',
    quote: 'The isolated cyber range labs and Wireshark triage exercises mirror real enterprise SOC workflows. Paying with Telebirr and tracking everything in the LMS was effortless.',
    rating: 5,
  },
];

export const LearningJourneyAndTestimonials: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-16">
      {/* 4-Step Learning Journey */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider">
            {t('journey.badge', 'How DITRI Works')}
          </span>
          <h2 className="text-3xl font-black text-white">
            {t('journey.title', 'From Registration to Verified Mastery in 4 Steps')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-2xl font-black text-slate-700">{s.num}</span>
                </div>
                <h3 className="text-base font-bold text-white">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-[#E5A93C] uppercase tracking-wider">
            {t('testimonials.badge', 'Community Impact')}
          </span>
          <h2 className="text-3xl font-black text-white">
            {t('testimonials.title', 'Trusted by Students, Professionals & Parents')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 text-[#E5A93C] fill-[#E5A93C]" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#00C2FF]/40" />
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800">
                <div className="text-sm font-bold text-white">{item.name}</div>
                <div className="text-[11px] text-[#16E0BD]">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
