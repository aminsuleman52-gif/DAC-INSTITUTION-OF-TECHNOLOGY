'use client';

import React from 'react';
import Link from 'next/link';
import { Rocket, ShieldCheck, CheckCircle2, ArrowRight, Building2, Award, Sparkles, Cpu } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export default function InnovationHubPage() {
  const { locale, t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-[#16E0BD] uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#16E0BD]" />
          Startup Incubation & Foundry
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">The DITRI Innovation Hub</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          We transform early-stage technological prototypes into scalable African startups. Providing mentorship, compute resources, legal advisory, and angel connections.
        </p>
      </div>

      {/* 3 Core Incubation Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 hover:border-slate-700 transition">
          <div className="w-10 h-10 rounded-xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center font-bold">1</div>
          <h3 className="text-base font-bold text-white">Prototype Labs</h3>
          <p className="text-xs text-slate-400">Access GPU compute, hardware breadboards, and continuous testing sandboxes.</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 hover:border-slate-700 transition">
          <div className="w-10 h-10 rounded-xl bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center font-bold">2</div>
          <h3 className="text-base font-bold text-white">Venture Mentorship</h3>
          <p className="text-xs text-slate-400">Work directly with African tech founders, patent attorneys, and product leaders.</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 hover:border-slate-700 transition">
          <div className="w-10 h-10 rounded-xl bg-[#E5A93C]/10 text-[#E5A93C] flex items-center justify-center font-bold">3</div>
          <h3 className="text-base font-bold text-white">Investor Demo Days</h3>
          <p className="text-xs text-slate-400">Pitch validated prototypes to regional angel groups and early-stage venture funds.</p>
        </div>
      </div>

      {/* Enterprise & Credential Services Section (Corporate Training & Verify Certificate) */}
      <div className="space-y-6 pt-4 border-t border-slate-800/80">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
            Hub Ecosystem Services
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Enterprise Training & Credential Verification
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Access our specialized industry training programs or authenticate official institutional credentials and research fellowships issued across DAC Institute.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Corporate Training Card */}
          <div className="relative group p-7 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 hover:border-[#00C2FF]/60 transition-all duration-300 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#00C2FF]/15 text-[#00C2FF] flex items-center justify-center shadow-lg shadow-[#00C2FF]/10">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white group-hover:text-[#00C2FF] transition-colors">
                    Corporate Technology Training
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30">
                    Enterprise
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tailored corporate cohorts for Telecommunications, Banking institutions, NGOs, and Government ministries. Equipping teams with certified cybersecurity, applied AI, and digital transformation proficiencies.
                </p>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16E0BD] shrink-0" />
                  <span>Custom curriculum aligned with enterprise goals</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16E0BD] shrink-0" />
                  <span>Executive AI strategy & SOC security audits</span>
                </li>
              </ul>
            </div>
            <Link
              href={`/${locale}/corporate`}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white text-xs font-bold transition-all duration-200 shadow-md group-hover:shadow-[#00C2FF]/20"
            >
              Explore Corporate Training
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Certificate Verification Card */}
          <div className="relative group p-7 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-900/40 border border-slate-800 hover:border-[#16E0BD]/60 transition-all duration-300 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#16E0BD]/15 text-[#16E0BD] flex items-center justify-center shadow-lg shadow-[#16E0BD]/10">
                <Award className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white group-hover:text-[#16E0BD] transition-colors">
                    Official Certificate Verification
                  </h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#16E0BD]/10 text-[#16E0BD] border border-[#16E0BD]/30">
                    Registry
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Authenticate official micro-credentials, executive diplomas, and research fellowships. Our instant cryptographic validator guarantees the authenticity of all DAC Institute credentials.
                </p>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16E0BD] shrink-0" />
                  <span>Instant verification by Credential ID</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16E0BD] shrink-0" />
                  <span>Tamper-evident institutional validation seal</span>
                </li>
              </ul>
            </div>
            <Link
              href={`/${locale}/verify`}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-[#16E0BD] hover:text-[#0A2540] text-white text-xs font-bold transition-all duration-200 shadow-md group-hover:shadow-[#16E0BD]/20"
            >
              Verify Credentials
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="p-8 bg-[#0A2540] border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-xl font-bold text-white">Have a prototype or research breakthrough?</h2>
          <p className="text-xs text-slate-400 mt-1">Submit your startup concept to our admission evaluation panel.</p>
        </div>
        <Link
          href={`/${locale}/admissions`}
          className="px-6 py-3 bg-[#00C2FF] text-[#0A2540] font-bold text-xs rounded-xl hover:brightness-105 flex items-center gap-2 shrink-0"
        >
          Submit Pitch Concept <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}