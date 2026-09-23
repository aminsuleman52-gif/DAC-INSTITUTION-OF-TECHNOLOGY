'use client';

import React from 'react';
import Link from 'next/link';
import { Award, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { CertificateCard } from '@/components/lms/CertificateCard';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

export default function StudentCertificatesPage() {
  const { user } = useAuth();
  const { locale } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Award className="w-8 h-8 text-[#E5A93C]" />
            <span>Earned Diplomas & Micro-Credentials</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Blockchain-verifiable institutional certificates issued to{' '}
            <span className="text-[#00C2FF] font-semibold">{user?.name || 'Murad Sufiyan'}</span>.
          </p>
        </div>

        <Link
          href={`/${locale}/verify`}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white text-xs font-bold transition flex items-center gap-2 self-start"
        >
          <ShieldCheck className="w-4 h-4 text-[#16E0BD]" /> Verify Credentials
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <CertificateCard
          learnerName={user?.name || 'Murad Sufiyan'}
          courseTitle="Generative AI & LLM Systems Professional"
          issueDate="August 15, 2026"
          certificateId="DAC-2026-AI-884"
        />

        <CertificateCard
          learnerName={user?.name || 'Murad Sufiyan'}
          courseTitle="Certified Ethical Hacker & SOC Operations Specialist"
          issueDate="June 20, 2026"
          certificateId="DAC-2026-CYBER-502"
        />
      </div>
    </div>
  );
}