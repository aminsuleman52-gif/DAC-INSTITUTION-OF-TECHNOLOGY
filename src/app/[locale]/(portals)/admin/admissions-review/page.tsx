'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface AdmissionRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  targetSchool: string;
  paymentMethod: string;
  status: string;
  submittedAt: string;
}

export default function AdmissionsReviewPage() {
  const { locale } = useTranslation();
  const [admissions, setAdmissions] = useState<AdmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/overview', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setAdmissions(Array.isArray(data?.admissions) ? data.admissions : []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Admissions Pipeline &amp; Applications</h1>
        <Link
          href={`/${locale}/admin`}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Admin Console
        </Link>
      </div>
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
        {loading ? (
          <p className="text-slate-400">Loading applications...</p>
        ) : admissions.length === 0 ? (
          <p className="text-slate-400">No admissions applications submitted yet.</p>
        ) : (
          admissions.map((app) => (
            <div
              key={app.id}
              className="p-4 bg-slate-800/50 rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
            >
              <div>
                <div className="font-bold text-white">
                  {app.fullName} • {app.targetSchool}
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  {app.email} • {app.phone} • {app.paymentMethod} • {app.submittedAt}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold self-start sm:self-center">
                {app.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
