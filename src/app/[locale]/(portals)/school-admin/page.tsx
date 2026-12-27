'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Building2,
  FileCheck2,
  ShieldCheck,
  BookOpen,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/authContext';

interface SchoolRow {
  id: string;
  title: string;
  dean: string;
  programsCount: number;
  enrollmentsCount: number;
}

interface ProgramRow {
  id: string;
  title: string;
  school: string;
  instructorName: string;
  status: 'Draft' | 'Published' | 'Archived';
  priceETB: number;
  enrollmentsCount: number;
}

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

interface ConsentRow {
  id: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  studentName: string;
  ageGroup: string;
  preferredLanguage: string;
  deliveryFormat: string;
  status: string;
  submittedAt: string;
}

function SchoolAdminContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<'overview' | 'admissions' | 'consents' | 'programs'>('overview');
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionRow[]>([]);
  const [consents, setConsents] = useState<ConsentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab === 'overview' || tab === 'admissions' || tab === 'consents' || tab === 'programs') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/school-admin/overview', { cache: 'no-store' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setErrorMsg(err?.error || 'Failed to load School Admin data.');
        return;
      }
      const data = await res.json();
      setSchools(Array.isArray(data?.schools) ? data.schools : []);
      setPrograms(Array.isArray(data?.programs) ? data.programs : []);
      setAdmissions(Array.isArray(data?.admissions) ? data.admissions : []);
      setConsents(Array.isArray(data?.parentConsents) ? data.parentConsents : []);
    } catch {
      setErrorMsg('Network error loading School Admin portal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const handleAdmissionStatus = async (id: string, status: 'Accepted' | 'Under Review' | 'Rejected') => {
    const res = await fetch('/api/admissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showNotice(`Admission application marked as ${status}.`);
      loadData();
    }
  };

  const handleConsentStatus = async (id: string, status: 'Approved' | 'Withdrawn') => {
    const res = await fetch('/api/parent-consent', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showNotice(`Guardian consent updated to ${status}.`);
      loadData();
    }
  };

  const handleToggleProgramStatus = async (courseId: string, status: 'Published' | 'Draft') => {
    const res = await fetch('/api/school-admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, status }),
    });
    if (res.ok) {
      showNotice(`Program status updated to ${status}.`);
      loadData();
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-400/15 text-rose-300 text-xs font-bold border border-rose-400/30">
            <Building2 className="w-3.5 h-3.5 text-rose-400" /> School Administration Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Academic Schools, Admissions &amp; Safeguarding Control
          </h1>
          <p className="text-xs text-slate-300">
            Signed in as <strong>{user?.name || 'School Admin'}</strong> • Manage all {schools.length} Academic Schools in PostgreSQL.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-rose-400 text-white text-xs font-bold flex items-center gap-2 self-start cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-rose-400 ${loading ? 'animate-spin' : ''}`} />
          Refresh School Data
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {notice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Academic Schools</div>
          <div className="text-2xl font-black text-white mt-1">{schools.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Active Programs</div>
          <div className="text-2xl font-black text-[#00C2FF] mt-1">{programs.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Admissions Queue</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{admissions.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Guardian Consents</div>
          <div className="text-2xl font-black text-[#16E0BD] mt-1">{consents.length}</div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'overview', label: 'Schools Directory', icon: Building2 },
          { id: 'admissions', label: 'Admissions Pipeline', icon: FileCheck2 },
          { id: 'consents', label: 'Guardian Consents', icon: ShieldCheck },
          { id: 'programs', label: 'School Programs', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                active
                  ? 'bg-rose-400 text-[#0A2540] border-rose-400'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {schools.map((s) => (
            <div key={s.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="font-bold text-base text-white">{s.title}</div>
              <div className="text-slate-400">Leadership: {s.dean}</div>
              <div className="flex gap-4 pt-1 text-[#00C2FF] font-semibold">
                <span>{s.programsCount} Programs</span>
                <span>{s.enrollmentsCount} Enrollments</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'admissions' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h2 className="text-base font-bold text-white">Admissions Applications ({admissions.length})</h2>
          {admissions.length === 0 ? (
            <p className="text-slate-400">No admissions applications submitted yet.</p>
          ) : (
            admissions.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">{a.fullName} • {a.targetSchool}</div>
                  <div className="text-slate-400">{a.email} • {a.phone} • {a.paymentMethod} • {a.submittedAt}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold">
                    {a.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAdmissionStatus(a.id, 'Accepted')}
                    className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdmissionStatus(a.id, 'Under Review')}
                    className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold cursor-pointer"
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdmissionStatus(a.id, 'Rejected')}
                    className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'consents' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h2 className="text-base font-bold text-white">School of Kids Guardian Consents ({consents.length})</h2>
          {consents.length === 0 ? (
            <p className="text-slate-400">No guardian consent records submitted yet.</p>
          ) : (
            consents.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">
                    Student: {c.studentName} ({c.ageGroup})
                  </div>
                  <div className="text-slate-400">
                    Parent: {c.parentName} ({c.parentEmail} • {c.parentPhone}) • {c.preferredLanguage} • {c.deliveryFormat}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#16E0BD]/15 text-[#16E0BD] font-bold">
                    {c.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleConsentStatus(c.id, c.status === 'Approved' ? 'Withdrawn' : 'Approved')}
                    className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#00C2FF] text-white font-bold cursor-pointer"
                  >
                    {c.status === 'Approved' ? 'Withdraw' : 'Approve'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'programs' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <h2 className="text-base font-bold text-white">School Programs Publishing ({programs.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2 pr-3">Program</th>
                  <th className="py-2 pr-3">Instructor</th>
                  <th className="py-2 pr-3">Enrolled</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {programs.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-3">
                      <div className="font-bold text-white">{p.title}</div>
                      <div className="text-[11px] text-slate-400">{p.school}</div>
                    </td>
                    <td className="py-3 pr-3">{p.instructorName}</td>
                    <td className="py-3 pr-3 font-bold text-[#00C2FF]">{p.enrollmentsCount}</td>
                    <td className="py-3 pr-3">{p.status}</td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleProgramStatus(p.id, p.status === 'Published' ? 'Draft' : 'Published')}
                        className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-[#00C2FF] cursor-pointer"
                      >
                        {p.status === 'Published' ? 'Set Draft' : 'Publish'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SchoolAdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-400">Loading School Admin dashboard...</div>}>
      <SchoolAdminContent />
    </Suspense>
  );
}
