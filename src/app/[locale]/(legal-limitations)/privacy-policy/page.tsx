import React from 'react';
import Link from 'next/link';
import { Shield, Lock, Eye, Database, Server, UserCheck, ArrowLeft } from 'lucide-react';

export default function PrivacyPolicyPage({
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-[#00C2FF] text-xs font-bold uppercase">
            <Shield className="w-3.5 h-3.5" />
            <span>Digital Campus Privacy Architecture</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Institutional Privacy Policy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Effective Date: Academic Year 2026/2027 • DAC Institute of Technology, Research and Innovation (DITRI)
          </p>
        </div>

        {/* Content Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xl space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Eye className="w-4 h-4 text-[#00C2FF]" />
              <h2>1. Student & Researcher Data Principles</h2>
            </div>
            <p>
              DAC Institute of Technology, Research and Innovation (DITRI) operates with strict adherence to ethical digital governance. We collect only data strictly necessary for educational delivery, laboratory code grading, identity verification for micro-credentials, and tuition transaction validation.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Database className="w-4 h-4 text-[#16E0BD]" />
              <h2>2. Information We Process</h2>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li><strong>Profile Information:</strong> Full legal name, institutional email, phone number, and selected academic schools.</li>
              <li><strong>Laboratory Telemetry:</strong> Code submissions, terminal activity in sandbox environments, and quiz assessment telemetry.</li>
              <li><strong>Billing & Tuitions:</strong> Student invoice identifiers, payment references (Telebirr, CBE Birr, Bank Transfers), and verification receipts. We do not store raw banking passwords.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-amber-500" />
              <h2>3. Cryptographic Storage & Client-Side Encryption</h2>
            </div>
            <p>
              Sensitive user preferences and mock session state are encrypted locally within the client&apos;s browser. Passwords undergo modern one-way cryptographic hashing before any evaluation, and verified certificates are registered immutably on the DITRI public verification ledger.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Server className="w-4 h-4 text-purple-400" />
              <h2>4. Third-Party Disclosures & International Access</h2>
            </div>
            <p>
              DITRI will never sell student data or researcher analytics to third-party commercial marketing brokers. Information is shared only with accredited examination boards upon student consent for degree articulation and credential audits.
            </p>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <h2>5. Your Privacy Rights</h2>
            </div>
            <p>
              Students and faculty members retain full rights to inspect, download a copy of their academic transcripts, and request closure of their digital sandbox profiles by contacting the Institutional Registrar.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
