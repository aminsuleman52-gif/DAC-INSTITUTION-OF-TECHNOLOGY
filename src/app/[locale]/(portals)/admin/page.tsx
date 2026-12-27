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
  AlertCircle,
  Building2,
  Star,
  FileCheck2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';
import { AdminAnalyticsCharts } from '@/components/portal/AdminAnalyticsCharts';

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
  enrollmentsCount?: number;
  coursesCount?: number;
  smeReviewsCount?: number;
  gradedCount?: number;
  actionsCount?: number;
  lastLoginAt?: string | null;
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
  lessonsCount?: number;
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

interface AdminConsentRow {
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

interface AdminSchoolRow {
  id: string;
  slug: string;
  title: string;
  dean: string;
  programsCount: number;
  publishedCount: number;
  enrollmentsCount: number;
}

interface AdminSmeReviewRow {
  id: string;
  programId: string;
  courseTitle: string;
  school: string;
  reviewerName: string;
  rating: number;
  reviewStatus: 'Approved' | 'Needs Revision' | 'Under Review';
  comments: string;
  createdAt: string;
}

interface AdminAdmissionRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  targetSchool: string;
  paymentMethod: string;
  status: string;
  submittedAt: string;
}

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const { user, changePassword } = useAuth();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [loadError, setLoadError] = useState('');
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
  const [consents, setConsents] = useState<AdminConsentRow[]>([]);
  const [schools, setSchools] = useState<AdminSchoolRow[]>([]);
  const [smeReviews, setSmeReviews] = useState<AdminSmeReviewRow[]>([]);
  const [admissions, setAdmissions] = useState<AdminAdmissionRow[]>([]);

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
    setActiveTab(tabParam || 'overview');
  }, [searchParams]);

  const loadOverview = useCallback(async () => {
    setIsRefreshing(true);
    setLoadError('');
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setLoadError(errData?.error || `Failed to load live admin overview (HTTP ${res.status}).`);
        return;
      }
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
      setConsents(Array.isArray(data.parentConsents) ? data.parentConsents : []);
      setSchools(Array.isArray(data.schools) ? data.schools : []);
      setSmeReviews(Array.isArray(data.smeReviews) ? data.smeReviews : []);
      setAdmissions(Array.isArray(data.admissions) ? data.admissions : []);
    } catch {
      setLoadError('Network error while fetching live PostgreSQL data.');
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

  const handleConfirmOrder = async (transactionId: string) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactionId, action: 'confirm' }),
    });
    if (res.ok) {
      showFeedback(`Payment ${transactionId} confirmed and student courses unlocked in PostgreSQL.`);
      loadOverview();
    } else {
      const err = await res.json().catch(() => ({}));
      setLoadError(err?.error || 'Failed to confirm order.');
    }
  };

  const handleToggleConsentStatus = async (id: string, status: 'Approved' | 'Withdrawn') => {
    const res = await fetch('/api/parent-consent', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showFeedback(`Guardian consent updated to ${status} in PostgreSQL.`);
      loadOverview();
    }
  };

  const handleAdmissionStatus = async (id: string, status: 'Accepted' | 'Under Review' | 'Rejected') => {
    const res = await fetch('/api/admissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showFeedback(`Admission application updated to ${status} in PostgreSQL.`);
      loadOverview();
    }
  };

  const studentsList = users.filter((u) => u.role === 'student');
  const instructorsList = users.filter((u) => u.role === 'instructor');
  const smesList = users.filter((u) => u.role === 'sme');
  const schoolAdminsList = users.filter((u) => u.role === 'school_admin');
  const adminsList = users.filter((u) => u.role === 'admin');

  const completedOrders = purchases.filter((p) => p.status === 'Completed');
  const pendingOrders = purchases.filter((p) => p.status === 'Pending');
  const totalRevenueBirr = completedOrders.reduce((sum, p) => sum + (Number(p.amountBirr) || 0), 0);
  const pendingRevenueBirr = pendingOrders.reduce((sum, p) => sum + (Number(p.amountBirr) || 0), 0);

  const gradedSubmissionsCount = submissions.filter((s) => s.status === 'Graded').length;
  const pendingSubmissionsCount = submissions.filter((s) => s.status === 'Pending').length;
  const smeApprovedCount = smeReviews.filter((r) => r.reviewStatus === 'Approved').length;
  const smePendingOrRevisionCount = smeReviews.length - smeApprovedCount;
  const smeAvgRating =
    smeReviews.length > 0
      ? smeReviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / smeReviews.length
      : 5.0;
  const admissionsAcceptedCount = admissions.filter((a) => a.status === 'Accepted').length;
  const admissionsPendingCount = admissions.length - admissionsAcceptedCount;

  const q = searchQuery.trim().toLowerCase();

  const tabs = [
    { id: 'overview', label: t('admin.overviewTab', 'Overview & Analytics'), icon: ShieldCheck },
    { id: 'users', label: t('admin.usersTab', 'All Users & Staff'), icon: Users },
    { id: 'schools', label: 'Academic Schools', icon: Building2 },
    { id: 'sme', label: 'SME Audits', icon: Star },
    { id: 'courses', label: t('admin.coursesTab', 'Courses & Enrollments'), icon: BookOpen },
    { id: 'admissions', label: 'Admissions', icon: FileCheck2 },
    { id: 'consents', label: 'Guardian Consents', icon: UserCheck },
    { id: 'assessments', label: t('admin.assessmentsTab', 'Exams & Submissions'), icon: ClipboardCheck },
    { id: 'transactions', label: t('admin.transactionsTab', 'Payments & Receipts'), icon: CreditCard },
    { id: 'cart', label: 'Carts', icon: ShoppingBag },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'activity', label: t('admin.activityTab', 'Activity Logs'), icon: Activity },
    { id: 'settings', label: 'Admin Security', icon: Settings },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/30">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            {t('admin.consoleTitle', 'Institutional Executive Administration Console')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Full Campus Oversight, Role Intelligence &amp; Control
          </h1>
          <p className="text-xs text-slate-300">
            Signed in as <strong>{user?.name}</strong> • Monitoring {adminsList.length} Admins, {schoolAdminsList.length} School Admins, {smesList.length} SMEs, {instructorsList.length} Instructors &amp; {studentsList.length} Students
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

      {loadError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Executive KPI Strip Across All Roles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">Admins &amp; School Admins</div>
          <div className="text-2xl font-black text-amber-300 mt-1">
            {adminsList.length + schoolAdminsList.length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {adminsList.length} Admin • {schoolAdminsList.length} School Admin
          </div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">SME &amp; Faculty</div>
          <div className="text-2xl font-black text-[#16E0BD] mt-1">
            {smesList.length + instructorsList.length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {instructorsList.length} Instructors • {smesList.length} SME
          </div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">Students</div>
          <div className="text-2xl font-black text-[#00C2FF] mt-1">{studentsList.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{situations.length} Active Enrollments</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">Schools &amp; Courses</div>
          <div className="text-2xl font-black text-white mt-1">{schools.length} / {courses.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {courses.filter((c) => c.status === 'Published').length} Published Live
          </div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">SME Quality Audits</div>
          <div className="text-2xl font-black text-orange-400 mt-1">{smeReviews.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Avg {smeAvgRating.toFixed(1)}/5 Rating</div>
        </Card>
        <Card className="p-4 bg-slate-900 border-slate-800">
          <div className="text-[11px] text-slate-400">Cleared Revenue</div>
          <div className="text-2xl font-black text-[#E5A93C] mt-1">{totalRevenueBirr.toLocaleString()}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">ETB • {pendingOrders.length} Pending</div>
        </Card>
      </div>

      {/* Filter & Quick Tab Strip */}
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
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  active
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

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search staff, students, courses..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
          />
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Interactive Graphical Analytics */}
          <AdminAnalyticsCharts
            roleCounts={{
              students: studentsList.length,
              instructors: instructorsList.length,
              smes: smesList.length,
              schoolAdmins: schoolAdminsList.length,
              admins: adminsList.length,
            }}
            schools={schools}
            completedRevenueETB={totalRevenueBirr}
            pendingRevenueETB={pendingRevenueBirr}
            completedOrdersCount={completedOrders.length}
            pendingOrdersCount={pendingOrders.length}
            gradedSubmissionsCount={gradedSubmissionsCount}
            pendingSubmissionsCount={pendingSubmissionsCount}
            smeApprovedCount={smeApprovedCount}
            smePendingOrRevisionCount={smePendingOrRevisionCount}
            smeAvgRating={smeAvgRating}
            admissionsAcceptedCount={admissionsAcceptedCount}
            admissionsPendingCount={admissionsPendingCount}
          />

          {/* Role Oversight Cards: Admins, School Admins, SMEs, Instructors */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300 uppercase text-[10px]">System Admins</span>
                <ShieldCheck className="w-4 h-4 text-amber-400" />
              </div>
              {adminsList.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="font-bold text-white">{a.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{a.email}</div>
                  <div className="text-[10px] text-[#00C2FF] mt-0.5">
                    {a.actionsCount || 0} actions • {a.lastLoginAt || 'Never logged in'}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-rose-300 uppercase text-[10px]">School Admins</span>
                <Building2 className="w-4 h-4 text-rose-400" />
              </div>
              {schoolAdminsList.map((sa) => (
                <div key={sa.id} className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="font-bold text-white">{sa.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{sa.email}</div>
                  <div className="text-[10px] text-rose-300 mt-0.5">
                    {schools.length} Schools • {admissions.length} Admissions • {consents.length} Consents
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-300 uppercase text-[10px]">SME Auditors</span>
                <Star className="w-4 h-4 text-orange-400" />
              </div>
              {smesList.map((s) => (
                <div key={s.id} className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="font-bold text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{s.email}</div>
                  <div className="text-[10px] text-orange-300 mt-0.5">
                    {s.smeReviewsCount || 0} Audits • Avg {smeAvgRating.toFixed(1)}/5
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#16E0BD] uppercase text-[10px]">Instructors</span>
                <BookOpen className="w-4 h-4 text-[#16E0BD]" />
              </div>
              {instructorsList.map((inst) => (
                <div key={inst.id} className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="font-bold text-white">{inst.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{inst.email}</div>
                  <div className="text-[10px] text-[#16E0BD] mt-0.5">
                    {inst.coursesCount || 0} Courses • {inst.gradedCount || 0} Graded Labs
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h2 className="text-base font-bold text-white">Student Enrollment &amp; Progress Tracking ({situations.length})</h2>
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
        </div>
      )}

      {activeTab === 'schools' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">All Academic Schools &amp; School Admin Oversight ({schools.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {schools
              .filter((s) => !q || s.title.toLowerCase().includes(q) || s.dean.toLowerCase().includes(q))
              .map((s) => (
                <div key={s.id} className="p-5 rounded-2xl bg-slate-800/50 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-white">{s.title}</div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold text-[10px]">
                      {s.publishedCount}/{s.programsCount} Published
                    </span>
                  </div>
                  <div className="text-slate-400">Lead / Dean: {s.dean}</div>
                  <div className="text-[#16E0BD] font-bold">{s.enrollmentsCount} Active Student Enrollments</div>
                </div>
              ))}
          </div>
        </div>
      )}

      {activeTab === 'sme' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">SME Curriculum Quality Audits ({smeReviews.length})</h2>
            <span className="text-xs font-bold text-orange-300">Average Score: {smeAvgRating.toFixed(1)} / 5</span>
          </div>
          {smeReviews.length === 0 ? (
            <p className="text-xs text-slate-400">No SME reviews submitted yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {smeReviews.map((r) => (
                <div key={r.id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-white">{r.courseTitle} ({r.school})</div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        r.reviewStatus === 'Approved'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : r.reviewStatus === 'Needs Revision'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {r.reviewStatus} • {r.rating}/5
                    </span>
                  </div>
                  <p className="text-slate-300">{r.comments}</p>
                  <div className="text-[11px] text-slate-400">
                    Audited by {r.reviewerName} • {r.createdAt}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'admissions' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Admissions Applications ({admissions.length})</h2>
          {admissions.length === 0 ? (
            <p className="text-xs text-slate-400">No admissions applications submitted yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {admissions.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-white">{app.fullName} • {app.targetSchool}</div>
                    <div className="text-slate-400">
                      {app.email} • {app.phone} • {app.paymentMethod} • {app.submittedAt}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] font-bold">
                      {app.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdmissionStatus(app.id, 'Accepted')}
                      className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdmissionStatus(app.id, 'Under Review')}
                      className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 cursor-pointer"
                    >
                      Review
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdmissionStatus(app.id, 'Rejected')}
                      className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
              .filter((a) => !q || a.details.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.actorRole.toLowerCase().includes(q))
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
          <h2 className="text-lg font-bold text-white">All Platform Courses &amp; Publishing Control ({courses.length})</h2>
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
                      <td className="py-3 pr-3 font-bold text-[#00C2FF]">{c.enrollmentsCount}</td>
                      <td className="py-3 pr-3">{c.priceETB.toLocaleString()} ETB</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            c.status === 'Published'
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">All Users, Staff &amp; Role Metrics ({users.length})</h2>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                { id: 'all', label: `All (${users.length})` },
                { id: 'admin', label: `Admins (${adminsList.length})` },
                { id: 'school_admin', label: `School Admins (${schoolAdminsList.length})` },
                { id: 'sme', label: `SMEs (${smesList.length})` },
                { id: 'instructor', label: `Instructors (${instructorsList.length})` },
                { id: 'student', label: `Students (${studentsList.length})` },
              ].map((rf) => (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setRoleFilter(rf.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                    roleFilter === rf.id
                      ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  {rf.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-[10px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3">User</th>
                  <th className="py-2.5 pr-3">Role</th>
                  <th className="py-2.5 pr-3">Responsibility Activity</th>
                  <th className="py-2.5 pr-3">Last Sign-In</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users
                  .filter((u) => roleFilter === 'all' || u.role === roleFilter)
                  .filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.includes(q))
                  .map((u) => (
                    <tr key={u.email}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-3 pr-3 uppercase font-bold text-[#00C2FF] text-[10px]">{u.role}</td>
                      <td className="py-3 pr-3 text-[11px] text-slate-300">
                        {u.role === 'student' && `${u.enrollmentsCount || 0} enrollments • `}
                        {u.role === 'instructor' && `${u.coursesCount || 0} courses • ${u.gradedCount || 0} graded • `}
                        {u.role === 'sme' && `${u.smeReviewsCount || 0} audits • `}
                        {u.actionsCount || 0} log events
                      </td>
                      <td className="py-3 pr-3 text-[11px] text-slate-400">{u.lastLoginAt || u.createdAt}</td>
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
            <h2 className="text-base font-bold text-white">Examinations &amp; Assignments ({assessments.length})</h2>
            <div className="space-y-2.5 text-xs">
              {assessments.map((a) => (
                <div key={a.id} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#00C2FF]">{a.type}</span>
                    <span className="text-slate-400">{a.submissionsCount} submissions</span>
                  </div>
                  <div className="font-bold text-white">{a.title}</div>
                  <div className="text-[11px] text-slate-400">{a.courseTitle} • By {a.createdBy}</div>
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
          <h2 className="text-lg font-bold text-white">Payments &amp; Transaction Receipts ({purchases.length})</h2>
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
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Actions</th>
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
                      <td className="py-3 pr-3">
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
                      <td className="py-3">
                        {p.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => handleConfirmOrder(p.transactionId)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] hover:bg-emerald-500/30 cursor-pointer"
                          >
                            Confirm &amp; Unlock
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'consents' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">School of Kids Guardian Consents ({consents.length})</h2>
          {consents.length === 0 ? (
            <p className="text-xs text-slate-400">No guardian consent records submitted yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {consents.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-white">{c.studentName} ({c.ageGroup})</div>
                    <div className="text-slate-400">
                      Guardian: {c.parentName} ({c.parentEmail} • {c.parentPhone}) • {c.preferredLanguage} • {c.submittedAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#16E0BD]/15 text-[#16E0BD] font-bold">
                      {c.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleConsentStatus(c.id, c.status === 'Approved' ? 'Withdrawn' : 'Approved')}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#00C2FF] text-white font-bold cursor-pointer"
                    >
                      {c.status === 'Approved' ? 'Withdraw' : 'Approve'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
              Issue &amp; Register Certificate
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
