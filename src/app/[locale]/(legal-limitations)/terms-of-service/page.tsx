import React from 'react';
import Link from 'next/link';
import { FileText, ShieldAlert, CheckCircle2, Terminal, Scale, ArrowLeft } from 'lucide-react';

export default function TermsOfServicePage({
  params,
}: {
  params: { locale?: string };
}) {
  const locale = params?.locale || 'en';

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Breadcrumb */}
        <div>
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#00C2FF] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to DAC Campus
          </Link>
        </div>

        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-bold uppercase">
            <Scale className="w-3.5 h-3.5" />
            <span>Digital Campus Governance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Terms of Academic & Digital Service
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Governing all students, instructors, and researchers accessing DAC Institute of Technology, Research and Innovation (DITRI) platforms.
          </p>
        </div>

        {/* Content Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <FileText className="w-4 h-4 text-[#00C2FF]" />
              <h2>1. Agreement to Terms</h2>
            </div>
            <p>
              By accessing the DITRI learning management portal, virtual laboratory clusters, or submitting admissions applications, you agree to comply with institutional academic regulations and ethical technology practices.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Terminal className="w-4 h-4 text-[#16E0BD]" />
              <h2>2. Laboratory Sandbox Acceptable Use Policy</h2>
            </div>
            <p>
              Virtual cloud environments, GPU clusters, and offensive cybersecurity sandbox simulations provided by DITRI are strictly intended for approved educational research. Any unauthorized scanning, penetration testing outside assigned network targets, or distribution of malicious payloads will result in immediate suspension and disciplinary action.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <CheckCircle2 className="w-4 h-4 text-amber-500" />
              <h2>3. Academic Integrity & Anti-Plagiarism Standards</h2>
            </div>
            <p>
              While students are actively encouraged to leverage the DITRI AI Campus Assistant for learning and debugging, all submitted capstone architectures, code projects, and thesis documents must represent genuine student engineering work.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <h2>4. Tuition, Invoicing & Non-Transferability</h2>
            </div>
            <p>
              Course enrollments, digital billing receipts, and student credentials are non-transferable. Verification IDs generated upon course completion remain bound to the verified student profile.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
