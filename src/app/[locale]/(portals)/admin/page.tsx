'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Users,
  BookOpen,
  ShoppingBag,
  Award,
  CreditCard,
  Settings,
  ShieldCheck,
  Search,
  CheckCircle2,
  ClipboardCheck,
  Activity,
  RefreshCw,
  UserCheck,
  UserX,
  Plus,
  Mail,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

interface AdminSituationRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  school: string;
  situation: string;
  participationRate: number;
  attendance: string;
  lastActive: string;
  progressPercent: number;
}

interface AdminCartRow {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  amountBirr: number;
  amountUSD: number;
  dateAdded: string;
}

interface AdminCertRow {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  finishDate: string;
  grade: string;
}

interface AdminPurchaseRow {
  id: string;
  transactionId: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  amountBirr: number;
  amountUSD: number;
  paymentMethod: string;
  purchaseDate: string;
  status: string;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

interface AdminCourseRow {
  id: string;
  title: string;
  school: string;
  instructorName: string;
  status: 'Draft' | 'Published' | 'Archived';
  priceETB: number;
  priceUSD: number;
  enrollmentsCount: number;
}

interface AdminAssessmentRow {
  id: string;
  title: string;
  type: string;
  courseTitle: string;
  createdBy: string;
  submissionsCount: number;
}

interface AdminSubmissionRow {
  id: string;
  studentName: string;
  courseTitle: string;
  assignmentTitle: string;
  status: string;
  score: number | null;
  submittedAt: string;
}

interface AdminActivityRow {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

interface AdminMessageRow {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const { user, changePassword } = useAuth();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [situations, setSituations] = useState<AdminSituationRow[]>([]);
  const [carts, setCarts] = useState<AdminCartRow[]>([]);
  const [certifications, setCertifications] = useState<AdminCertRow[]>([]);
  const [purchases, setPurchases] = useState<AdminPurchaseRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [courses, setCourses] = useState<AdminCourseRow[]>([]);
  const [assessments, setAssessments] = useState<AdminAssessmentRow[]>([]);
  const [submissions, setSubmissions] = useState<AdminSubmissionRow[]>([]);
  const [activities, setActivities] = useState<AdminActivityRow[]>([]);
  const [messages, setMessages] = useState<AdminMessageRow[]>([]);

  const [certStudentName, setCertStudentName] = useState('');
  const [certStudentEmail, setCertStudentEmail] = useState('');
  const [certCourseTitle, setCertCourseTitle] = useState('');
  const [certGrade, setCertGrade] = useState('Distinction');

  const [adminCurrentPassword, setAdminCurrentPassword] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminPasswordMsg, setAdminPasswordMsg] = useState('');
  const [adminPasswordErr, setAdminPasswordErr] = useState('');

  const showFeedback = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 4000);
  };

  useEffect(() => {
    const tabParam = searchParams?.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  const loadOverview = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setSituations(Array.isArray(data.situations) ? data.situations : []);
      setCarts(Array.isArray(data.prospectiveCarts) ? data.prospectiveCarts : []);
      setCertifications(Array.isArray(data.certificates) ? data.certificates : []);
      setPurchases(Array.isArray(data.purchases) ? data.purchases : []);
      setUsers(Array.isArray(data.users) ? data.users : []);
      setCourses(Array.isArray(data.courses) ? data.courses : []);
      setAssessments(Array.isArray(data.assessments) ? data.assessments : []);
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
      setActivities(Array.isArray(data.activities) ? data.activities : []);
      setMessages(Array.isArray(data.contactMessages) ? data.contactMessages : []);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
    const timer = setInterval(loadOverview, 15000);
    return () => clearInterval(timer);
  }, [loadOverview]);

  const handleToggleUserActive = async (u: AdminUserRow) => {
    if (u.email.toLowerCase() === user?.email?.toLowerCase()) {
      showFeedback('You cannot suspend your own active admin account.');
      return;
    }
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
    });
    if (res.ok) {
      showFeedback(`${u.email} ${u.isActive ? 'suspended' : 'activated'}.`);
      loadOverview();
    }
  };

  const handleSetCourseStatus = async (courseId: string, status: 'Draft' | 'Published' | 'Archived') => {
    const res = await fetch('/api/admin/courses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, status }),
    });
    if (res.ok) {
      showFeedback(`Course status updated to ${status}.`);
      loadOverview();
    }
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certStudentName.trim() || !certCourseTitle.trim()) return;
    const res = await fetch('/api/admin/certificates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: certStudentName.trim(),
        studentEmail: certStudentEmail.trim(),
        courseTitle: certCourseTitle.trim(),
        grade: certGrade,
      }),
    });
    if (res.ok) {
      setCertStudentName('');
      setCertStudentEmail('');
      setCertCourseTitle('');
      showFeedback('Verified certificate issued and added to PostgreSQL ledger!');
      loadOverview();
    }
  };

  const handleAdminPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPasswordErr('');
    setAdminPasswordMsg('');
    const res = await changePassword(adminCurrentPassword, adminNewPassword);
    if (res.success) {
      setAdminCurrentPassword('');
      setAdminNewPassword('');
      setAdminPasswordMsg(res.message);
    } else {
      setAdminPasswordErr(res.message);
    }
  };

  const studentsList = users.filter((u) => u.role === 'student');
  const instructorsList = users.filter((u) => u.role === 'instructor');
  const totalRevenueBirr = purchases
    .filter((p) => p.status === 'Completed')
    .reduce((sum, p) => sum + (Number(p.amountBirr) || 0), 0);
  const q = searchQuery.trim().toLowerCase();

  const tabs = [
    { id: 'overview', label: t('admin.overviewTab', 'Overview & Reports'), icon: ShieldCheck },
    { id: 'activity', label: t('admin.activityTab', 'Live Activity Feed'), icon: Activity },
    { id: 'courses', label: t('admin.coursesTab', 'Courses & Enrollments'), icon: BookOpen },
    { id: 'users', label: t('admin.usersTab', 'Students, Instructors & Users'), icon: Users },
    { id: 'assessments', label: t('admin.assessmentsTab', 'Exams & Submissions'), icon: ClipboardCheck },
    { id: 'transactions', label: t('admin.transactionsTab', 'Payments & Receipts'), icon: CreditCard },
    { id: 'cart', label: 'Prospective Carts', icon: ShoppingBag },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'settings', label: 'Admin Security', icon: Settings },
  ];

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/30">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            {t('admin.consoleTitle', 'Institutional Administration Console')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Campus Executive Management & Activity Control
          </h1>
          <p className="text-xs text-slate-300">
            Signed in as <strong>{user?.name}</strong> • Live Activity &amp; Platform Control
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          className="px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-white text-xs font-bold flex items-center gap-2 self-start cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#00C2FF] ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Live Data
        </button>
      </div>

      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Students</div>
          <div className="text-2xl font-black text-white mt-1">{studentsList.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Instructors</div>
          <div className="text-2xl font-black text-[#16E0BD] mt-1">{instructorsList.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Courses ({courses.filter((c) => c.status === 'Published').length} Live)</div>
          <div className="text-2xl font-black text-[#00C2FF] mt-1">{courses.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Active Enrollments</div>
          <div className="text-2xl font-black text-white mt-1">{situations.length}</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-xs text-slate-400">Total Revenue</div>
          <div className="text-2xl font-black text-[#E5A93C] mt-1">{totalRevenueBirr.toLocaleString()} ETB</div>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${active
                  ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter students, courses, TXN..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
          />
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Student Enrollment & Progress Tracking ({situations.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">Student</th>
                    <th className="py-2.5 pr-3">Course</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 pr-3">Progress</th>
                    <th className="py-2.5">Last Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {situations
                    .filter((s) => !q || s.name.toLowerCase().includes(q) || s.course.toLowerCase().includes(q))
                    .map((s) => (
                      <tr key={s.id}>
                        <td className="py-3 pr-3">
                          <div className="font-bold text-white">{s.name}</div>
                          <div className="text-[11px] text-slate-400">{s.email}</div>
                        </td>
                        <td className="py-3 pr-3">{s.course}</td>
                        <td className="py-3 pr-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] text-[10px] font-bold">
                            {s.situation}
                          </span>
                        </td>
                        <td className="py-3 pr-3 font-bold text-[#16E0BD]">{s.progressPercent}%</td>
                        <td className="py-3 text-slate-400">{s.lastActive}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00C2FF]" /> Recent Activity
              </h2>
              <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs">
                {activities.slice(0, 10).map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="font-bold text-[#00C2FF]">{a.action}</span>
                      <span className="text-slate-500">{a.createdAt}</span>
                    </div>
                    <div className="text-slate-200">{a.details}</div>
                    <div className="text-[10px] text-slate-400">
                      By {a.actorName} ({a.actorRole})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E5A93C]" /> Contact Inquiries ({messages.length})
              </h2>
              <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
                {messages.length === 0 ? (
                  <p className="text-slate-400">No contact inquiries yet.</p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                      <div className="font-bold text-white">{m.name} ({m.email})</div>
                      <p className="text-slate-300">{m.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white">Real-Time Platform Activity Logs ({activities.length})</h2>
            <span className="text-[11px] text-emerald-400">Auto-refreshes every 15s</span>
          </div>
          <div className="space-y-2.5 text-xs">
            {activities
              .filter((a) => !q || a.details.toLowerCase().includes(q) || a.action.toLowerCase().includes(q))
              .map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#00C2FF]/15 text-[#00C2FF] font-mono text-[10px] font-bold">
                        {a.action}
                      </span>
                      <span className="font-bold text-white">{a.actorName}</span>
                      <span className="text-[10px] text-slate-400">({a.actorRole})</span>
                    </div>
                    <div className="text-slate-300">{a.details}</div>
                  </div>
                  <div className="text-[11px] text-slate-500 shrink-0">{a.createdAt}</div>
                </div>
              ))}
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">All Platform Courses & Publishing Control ({courses.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Course</th>
                  <th className="py-2.5 pr-3">Instructor</th>
                  <th className="py-2.5 pr-3">Enrolled</th>
                  <th className="py-2.5 pr-3">Price</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {courses
                  .filter((c) => !q || c.title.toLowerCase().includes(q) || c.instructorName.toLowerCase().includes(q))
                  .map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-white">{c.title}</div>
                        <div className="text-[11px] text-slate-400">{c.school}</div>
                      </td>
                      <td className="py-3 pr-3">{c.instructorName}</td>
                      <td className="py-3 pr-3 font-bold text-[#00C2FF]">
                        {c.enrollmentsCount}
                      </td>
                      <td className="py-3 pr-3">{c.priceETB.toLocaleString()} ETB</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${c.status === 'Published'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleSetCourseStatus(c.id, c.status === 'Published' ? 'Draft' : 'Published')
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-[11px] cursor-pointer"
                        >
                          {c.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">User Registration & Account Management ({users.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3">User</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 pr-3">Joined</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users
                  .filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.includes(q))
                  .map((u) => (
                    <tr key={u.email}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-3 pr-3 uppercase font-bold text-[#00C2FF] text-[10px]">{u.role}</td>
                      <td className="py-3 pr-3 text-slate-400">{u.createdAt}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isActive !== false ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}
                        >
                          {u.isActive !== false ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleUserActive(u)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          {u.isActive !== false ? <UserX className="w-3.5 h-3.5 text-rose-400" /> : <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
                          {u.isActive !== false ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Examinations & Assignments ({assessments.length})</h2>
            <div className="space-y-2.5 text-xs">
              {assessments.map((a) => (
                <div key={a.id} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#00C2FF]">{a.type}</span>
                    <span className="text-slate-400">
                      {a.submissionsCount} submissions
                    </span>
                  </div>
                  <div className="font-bold text-white">{a.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {a.courseTitle} • By {a.createdBy}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Recent Submissions ({submissions.length})</h2>
            <div className="space-y-2.5 text-xs">
              {submissions.map((s) => (
                <div key={s.id} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-white">{s.studentName}</span>
                    <span className={s.status === 'Graded' ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                      {s.status} {s.score !== null && s.score !== undefined ? `(${s.score}%)` : ''}
                    </span>
                  </div>
                  <div className="text-slate-300">{s.assignmentTitle}</div>
                  <div className="text-[11px] text-slate-500">{s.courseTitle} • {s.submittedAt}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Payments & Transaction Receipts ({purchases.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3">Transaction ID</th>
                  <th className="py-2.5 pr-3">Student</th>
                  <th className="py-2.5 pr-3">Courses</th>
                  <th className="py-2.5 pr-3">Method</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {purchases
                  .filter((p) => !q || p.transactionId.toLowerCase().includes(q) || p.studentName.toLowerCase().includes(q))
                  .map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#00C2FF]">{p.transactionId}</td>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-white">{p.studentName}</div>
                        <div className="text-[11px] text-slate-400">{p.studentEmail}</div>
                      </td>
                      <td className="py-3 pr-3">{p.courseTitle || 'Course Enrollment'}</td>
                      <td className="py-3 pr-3">{p.paymentMethod}</td>
                      <td className="py-3 pr-3 font-bold text-white">{Number(p.amountBirr).toLocaleString()} ETB</td>
                      <td className="py-3 pr-3 text-slate-400">{p.purchaseDate}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            p.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : p.status === 'Pending'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-rose-500/10 text-rose-400'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cart' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Prospective Carts Awaiting Payment ({carts.length})</h2>
          <div className="space-y-3 text-xs">
            {carts.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col sm:flex-row justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{c.studentEmail}</div>
                  <div className="text-[#00C2FF]">{c.courseTitle}</div>
                  <div className="text-slate-400 text-[11px]">Added: {c.dateAdded}</div>
                </div>
                <div className="font-bold text-white text-right">
                  {Number(c.amountBirr).toLocaleString()} ETB (${c.amountUSD})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'certificates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleIssueCertificate} className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs self-start">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00C2FF]" /> Issue Verified Certificate
            </h2>
            <input
              required
              type="text"
              value={certStudentName}
              onChange={(e) => setCertStudentName(e.target.value)}
              placeholder="Student Full Name"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <input
              type="email"
              value={certStudentEmail}
              onChange={(e) => setCertStudentEmail(e.target.value)}
              placeholder="Student Email"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <input
              required
              type="text"
              value={certCourseTitle}
              onChange={(e) => setCertCourseTitle(e.target.value)}
              placeholder="Course / Program Title"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <input
              type="text"
              value={certGrade}
              onChange={(e) => setCertGrade(e.target.value)}
              placeholder="Grade (e.g. Distinction)"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer">
              Issue & Register Certificate
            </button>
          </form>

          <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">Issued Certificates Ledger ({certifications.length})</h2>
            {certifications.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex justify-between items-center gap-4">
                <div>
                  <div className="font-mono font-bold text-[#00C2FF]">{c.id}</div>
                  <div className="font-bold text-white">{c.studentName}</div>
                  <div className="text-slate-300">{c.courseTitle}</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-bold">{c.grade}</div>
                  <div className="text-[11px] text-slate-400">{c.finishDate}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-white">Authorized Administrators</h2>
            {users
              .filter((u) => u.role === 'admin')
              .map((a) => (
                <div key={a.email} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="font-bold text-white">{a.name}</div>
                  <div className="text-[#00C2FF]">{a.email}</div>
                  <div className="text-slate-400">{a.phone || 'Administrator'}</div>
                </div>
              ))}
          </div>

          <form onSubmit={handleAdminPasswordChange} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-white">Change Administrator Password</h2>
            {adminPasswordErr && <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400">{adminPasswordErr}</div>}
            {adminPasswordMsg && <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">{adminPasswordMsg}</div>}
            <input
              type="password"
              value={adminCurrentPassword}
              onChange={(e) => setAdminCurrentPassword(e.target.value)}
              placeholder="Current Password"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <input
              type="password"
              value={adminNewPassword}
              onChange={(e) => setAdminNewPassword(e.target.value)}
              placeholder="New Password"
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold cursor-pointer">
              Update Admin Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-slate-400">Loading admin portal...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
