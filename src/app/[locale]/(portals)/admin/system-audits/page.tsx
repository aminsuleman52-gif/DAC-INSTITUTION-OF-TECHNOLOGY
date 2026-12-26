'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface ActivityRow {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export default function SystemAuditsPage() {
  const { locale } = useTranslation();
  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/overview', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setActivities(Array.isArray(data?.activities) ? data.activities : []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">System Security &amp; Access Audit Trails</h1>
        <Link
          href={`/${locale}/admin?tab=activity`}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Admin Console
        </Link>
      </div>
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-2 text-xs font-mono text-slate-300">
        {loading ? (
          <div className="text-slate-400">Loading audit logs...</div>
        ) : activities.length === 0 ? (
          <div className="text-slate-400">No audit events recorded yet.</div>
        ) : (
          activities.map((a) => (
            <div key={a.id} className="p-2.5 rounded-lg bg-slate-800/40 border border-slate-800">
              [{a.createdAt}] <span className="text-[#00C2FF]">{a.action}</span> — {a.actorName} ({a.actorRole}): {a.details}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
