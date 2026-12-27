'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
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
  const [notice, setNotice] = useState('');

  const loadAdmissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setAdmissions(Array.isArray(data?.admissions) ? data.admissions : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdmissions();
  }, [loadAdmissions]);

  const updateStatus = async (id: string, status: 'Accepted' | 'Under Review' | 'Rejected') => {
    const res = await fetch('/api/admissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setNotice(`Application marked as ${status} in PostgreSQL.`);
      setTimeout(() => setNotice(''), 3500);
      loadAdmissions();
    }
  };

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
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
        {loading ? (
          <p className="text-slate-400">Loading applications...</p>
        ) : admissions.length === 0 ? (
          <p className="text-slate-400">No admissions applications submitted yet.</p>
        ) : (
          admissions.map((app) => (
            <div
              key={app.id}
              className="p-4 bg-slate-800/50 rounded-xl flex flex-col md:flex-row md:justify-between md:items-center gap-3"
            >
              <div>
                <div className="font-bold text-white">
                  {app.fullName} • {app.targetSchool}
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  {app.email} • {app.phone} • {app.paymentMethod} • {app.submittedAt}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold">
                  {app.status}
                </span>
                <button
                  type="button"
                  onClick={() => updateStatus(app.id, 'Accepted')}
                  className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold rounded-lg cursor-pointer"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(app.id, 'Under Review')}
                  className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-200 rounded-lg cursor-pointer"
                >
                  Review
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(app.id, 'Rejected')}
                  className="px-3 py-1 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-lg cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
