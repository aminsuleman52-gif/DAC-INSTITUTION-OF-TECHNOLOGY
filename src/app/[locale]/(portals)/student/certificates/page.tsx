'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Award, ShieldCheck } from 'lucide-react';
import { CertificateCard } from '@/components/lms/CertificateCard';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

interface StudentCertificateView {
  id: string;
  learnerName: string;
  courseTitle: string;
  issueDate: string;
  grade?: string;
  status: string;
}

export default function StudentCertificatesPage() {
  const { user } = useAuth();
  const { locale } = useTranslation();
  const [certificates, setCertificates] = useState<StudentCertificateView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (!user?.email) {
      setLoading(false);
      return;
    }
    fetch('/api/student/certificates', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { certificates: [] }))
      .then((data) => setCertificates(Array.isArray(data?.certificates) ? data.certificates : []))
      .finally(() => setLoading(false));
  }, [user?.email]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Award className="w-8 h-8 text-[#E5A93C]" />
            <span>Earned Diplomas &amp; Micro-Credentials</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Verified institutional certificates issued to{' '}
            <span className="text-[#00C2FF] font-semibold">{user?.name || 'Student'}</span>.
          </p>
        </div>

        <Link
          href={`/${locale}/verify`}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-white text-xs font-bold transition flex items-center gap-2 self-start"
        >
          <ShieldCheck className="w-4 h-4 text-[#16E0BD]" /> Verify Credentials
        </Link>
      </div>

      {loading ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          Loading certificates...
        </div>
      ) : certificates.length === 0 ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          No certificates issued yet. Complete your enrolled course modules and assessments to earn a verified credential.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {certificates.map((cert) => (
            <CertificateCard
              key={cert.id}
              learnerName={cert.learnerName}
              courseTitle={cert.courseTitle}
              issueDate={cert.issueDate}
              certificateId={cert.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
