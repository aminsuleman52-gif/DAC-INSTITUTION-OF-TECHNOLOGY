import React from 'react';
import Link from 'next/link';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  FileCheck, 
  Building2, 
  ExternalLink,
  GraduationCap,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function AccreditationStatusPage({
  params,
}: {
  params: { locale?: string };
}) {
  const locale = params?.locale || 'en';

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 dark:text-amber-300 text-xs font-bold tracking-wide uppercase">
            <ShieldAlert className="w-4 h-4" />
            <span>Official Institutional Status & Governance Disclosure</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            Accreditation & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00C2FF] via-[#16E0BD] to-[#E5A93C]">Institutional Standing</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            DAC Institute of Technology, Research and Innovation (DITRI) operates with total legal transparency, rigorous academic governance, and world-class laboratory competency standards.
          </p>
        </div>

        {/* Primary Transparency Notice Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl relative overflow-hidden space-y-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#00C2FF]/10 to-transparent rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00C2FF] to-[#16E0BD] flex items-center justify-center text-[#0A2540] shadow-lg shrink-0">
              <Award className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Dual Institutional Pathway Framework
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Understanding the distinction between Applied Engineering Micro-Credentials and Formal Degree Articulations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: Applied Tech Credentials */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>1. Applied Engineering Micro-Certifications</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                All professional certifications issued directly by DITRI validate rigorous practical mastery in AI Engineering, Cybersecurity SOC operations, Cloud Infrastructure, and Language Proficiency.
              </p>
              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Cryptographically signed via digital public registry
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Industry-recognized laboratory capstone requirement
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Direct employer verification through QR credentials
                </li>
              </ul>
            </div>

            {/* Column 2: University Degree Tracks */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 space-y-4">
              <div className="flex items-center gap-2 text-[#00C2FF] font-bold text-sm">
                <Building2 className="w-4 h-4" />
                <span>2. Formal University Degree Articulations</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Formal undergraduate and postgraduate academic degrees are delivered in academic partnership with accredited national and international collegiate degree-granting bodies.
              </p>
              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF]" />
                  Complies with National Higher Education accreditation bodies
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF]" />
                  Official transferable credit hour equivalents
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00C2FF]" />
                  Institutional thesis defense and academic review board
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 3 Value Cards: Governance, Verification, Ethics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-[#00C2FF] flex items-center justify-center font-bold">
              <FileCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Instant Credential Verification</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Employers and institutions can immediately confirm any graduate credential using our public blockchain-ready registry without waiting for manual postal transcripts.
            </p>
            <Link 
              href={`/${locale}/verify`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00C2FF] hover:underline pt-2"
            >
              Verify a Credential <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Quality Assurance Council</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Every course syllabus undergoes bi-annual peer reviews by industry leaders from global technology firms and senior university faculty advisors.
            </p>
            <Link 
              href={`/${locale}/schools`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:underline pt-2"
            >
              View 9 Academic Schools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Registrar Direct Inquiries</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Need formal institutional documentation, syllabi equivalency letters, or corporate sponsorship verification? Our academic registrar office is available.
            </p>
            <Link 
              href={`/${locale}/admissions`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 hover:underline pt-2"
            >
              Admissions & Registrar <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0A2540] to-slate-950 border border-cyan-500/20 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-1">
            <div className="text-sm font-bold text-[#00C2FF] flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Ready to explore programs?
            </div>
            <p className="text-xs text-slate-300">
              Discover industry certifications, degree articulations, and our 4-language digital campus.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/schools`}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs shadow-lg hover:scale-105 transition"
            >
              Browse Academic Schools
            </Link>
            <Link
              href={`/${locale}/admissions`}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition"
            >
              Enroll Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
