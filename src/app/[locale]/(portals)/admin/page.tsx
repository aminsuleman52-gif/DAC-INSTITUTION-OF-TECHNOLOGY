'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Users,
  BookOpen,
  ShoppingBag,
  Award,
  CreditCard,
  Settings,
  ShieldCheck,
  TrendingUp,
  Search,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Clock,
  Mail,
  Phone,
  ArrowUpRight,
  Filter,
  Plus,
  Download,
  Check,
  ExternalLink,
  Sparkles,
  Layers,
  AlertTriangle,
  UserCheck,
  Percent,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AUTHORIZED_ADMIN_WHITELIST, useAuth } from '@/lib/authContext';
import { SCHOOLS_CATALOG } from '@/lib/constants';

// Data types
export interface StudentSituation {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  school: string;
  situation: 'Active & On Track' | 'Fast-Tracker' | 'Lab In-Progress' | 'Needs Attention' | 'At-Risk';
  participationRate: number; // percentage
  attendance: string; // e.g. "24/24 Sessions"
  lastActive: string;
  currentModule: string;
  progressPercent: number;
  startDate: string;
}

export interface ProspectiveCartItem {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  courseTitle: string;
  schoolName: string;
  amountBirr: number;
  amountUSD: number;
  dateAdded: string;
  status: 'In Cart - Awaiting Payment' | 'Abandoned - Follow-up Needed' | 'Checkout Step 2 - CBE Pending';
  intentScore: 'High' | 'Medium' | 'Low';
}

export interface CertifiedStudent {
  id: string;
  certificateId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  courseTitle: string;
  schoolName: string;
  startDate: string;
  finishDate: string;
  finalScore: number;
  grade: 'Distinction' | 'High Distinction' | 'Pass';
  verificationStatus: 'Verified on Blockchain' | 'Issued';
}

export interface CoursePurchase {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  schoolName: string;
  amountBirr: number;
  paymentMethod: string;
  purchaseDate: string;
  status: 'Completed' | 'Active';
}

// Seed Data
const SEED_SITUATIONS: StudentSituation[] = [
  {
    id: 'STU-101',
    name: 'Liya Kassa Mengistu',
    email: 'liya.kassa@gmail.com',
    phone: '+251911445566',
    course: 'Ethical Hacking & Defensive SOC Operations',
    school: 'School of Cybersecurity',
    situation: 'Fast-Tracker',
    participationRate: 98,
    attendance: '24/24 Sessions',
    lastActive: '12 mins ago',
    currentModule: 'Module 3: Offensive Penetration Testing',
    progressPercent: 78,
    startDate: 'May 15, 2026',
  },
  {
    id: 'STU-102',
    name: 'Dawit Kebede Tadesse',
    email: 'dawit.kebede@outlook.com',
    phone: '+251922334455',
    course: 'Generative AI & LLM Systems Professional',
    school: 'School of Artificial Intelligence',
    situation: 'Active & On Track',
    participationRate: 94,
    attendance: '23/24 Sessions',
    lastActive: '1 hour ago',
    currentModule: 'Module 2: Fine-Tuning & Quantization (LoRA)',
    progressPercent: 62,
    startDate: 'Jun 01, 2026',
  },
  {
    id: 'STU-103',
    name: 'Selamawit Hailu',
    email: 'selamawit.h@yahoo.com',
    phone: '+251933556677',
    course: 'Applied Enterprise Data Science & Big Data',
    school: 'School of Data Science',
    situation: 'Lab In-Progress',
    participationRate: 91,
    attendance: '22/24 Sessions',
    lastActive: '3 hours ago',
    currentModule: 'Module 3: BI & Executive Dashboards (DAX)',
    progressPercent: 55,
    startDate: 'Jun 10, 2026',
  },
  {
    id: 'STU-104',
    name: 'Mohammedamin Nur',
    email: 'mohammedamin.nur@gmail.com',
    phone: '+251944667788',
    course: 'Enterprise Full-Stack & Cloud Architecture',
    school: 'School of Software Engineering',
    situation: 'Fast-Tracker',
    participationRate: 100,
    attendance: '24/24 Sessions',
    lastActive: '5 mins ago',
    currentModule: 'Module 4: Microservices & High Scalability',
    progressPercent: 92,
    startDate: 'Apr 20, 2026',
  },
  {
    id: 'STU-105',
    name: 'Betelhem Tadesse',
    email: 'betelhem.t@techafrica.org',
    phone: '+251955778899',
    course: 'Executive Leadership in Digital Transformation',
    school: 'School of Digital Transformation',
    situation: 'Active & On Track',
    participationRate: 88,
    attendance: '20/24 Sessions',
    lastActive: 'Yesterday',
    currentModule: 'Module 2: Business Process Re-engineering (BPMN)',
    progressPercent: 50,
    startDate: 'Jul 01, 2026',
  },
  {
    id: 'STU-106',
    name: 'Yared Assefa',
    email: 'yared.assefa@gmail.com',
    phone: '+251966889900',
    course: 'Multi-Cloud Infrastructure & Kubernetes',
    school: 'School of Cloud Computing',
    situation: 'Needs Attention',
    participationRate: 64,
    attendance: '16/24 Sessions',
    lastActive: '4 days ago',
    currentModule: 'Module 2: Docker & Kubernetes Deep Dive',
    progressPercent: 32,
    startDate: 'Jun 05, 2026',
  },
  {
    id: 'STU-107',
    name: 'Natnael Girma',
    email: 'natnael.girma@gmail.com',
    phone: '+251977990011',
    course: 'Enterprise Routing, Switching & Network Automation',
    school: 'School of Networking',
    situation: 'At-Risk',
    participationRate: 48,
    attendance: '11/24 Sessions',
    lastActive: '8 days ago',
    currentModule: 'Module 1: Routing Protocols & Switching (OSPF)',
    progressPercent: 20,
    startDate: 'May 20, 2026',
  },
];

const SEED_PROSPECTIVE_CARTS: ProspectiveCartItem[] = [
  {
    id: 'CART-701',
    studentName: 'Abel Tesfaye Wolde',
    studentEmail: 'abel.tesfaye@gmail.com',
    studentPhone: '+251912345678',
    courseTitle: 'Generative AI & LLM Systems Professional',
    schoolName: 'School of Artificial Intelligence',
    amountBirr: 48000,
    amountUSD: 400,
    dateAdded: 'Sep 22, 2026 - 11:30 AM',
    status: 'In Cart - Awaiting Payment',
    intentScore: 'High',
  },
  {
    id: 'CART-702',
    studentName: 'Hanan Mohammed Ali',
    studentEmail: 'hanan.ali@outlook.com',
    studentPhone: '+251923456789',
    courseTitle: 'Ethical Hacking & Defensive SOC Operations',
    schoolName: 'School of Cybersecurity',
    amountBirr: 48000,
    amountUSD: 400,
    dateAdded: 'Sep 22, 2026 - 09:15 AM',
    status: 'Checkout Step 2 - CBE Pending',
    intentScore: 'High',
  },
  {
    id: 'CART-703',
    studentName: 'Kalkidan Bekele',
    studentEmail: 'kalkidan.b@yahoo.com',
    studentPhone: '+251934567890',
    courseTitle: 'Enterprise Full-Stack & Cloud Architecture',
    schoolName: 'School of Software Engineering',
    amountBirr: 54000,
    amountUSD: 450,
    dateAdded: 'Sep 21, 2026 - 04:45 PM',
    status: 'Abandoned - Follow-up Needed',
    intentScore: 'Medium',
  },
  {
    id: 'CART-704',
    studentName: 'Tewodros Kassahun',
    studentEmail: 'tewodros.k@gmail.com',
    studentPhone: '+251945678901',
    courseTitle: 'Multi-Cloud Infrastructure & Kubernetes',
    schoolName: 'School of Cloud Computing',
    amountBirr: 50400,
    amountUSD: 420,
    dateAdded: 'Sep 20, 2026 - 02:20 PM',
    status: 'Abandoned - Follow-up Needed',
    intentScore: 'Medium',
  },
  {
    id: 'CART-705',
    studentName: 'Marta Getachew',
    studentEmail: 'marta.g@techcorp.et',
    studentPhone: '+251956789012',
    courseTitle: 'Applied Enterprise Data Science & Big Data',
    schoolName: 'School of Data Science',
    amountBirr: 45600,
    amountUSD: 380,
    dateAdded: 'Sep 20, 2026 - 10:05 AM',
    status: 'In Cart - Awaiting Payment',
    intentScore: 'High',
  },
];

const SEED_CERTIFIED_STUDENTS: CertifiedStudent[] = [
  {
    id: 'CERT-501',
    certificateId: 'DAC-CERT-2026-AI-881',
    studentName: 'Samuel Zerihun Desta',
    studentEmail: 'samuel.zerihun@gmail.com',
    studentPhone: '+251911889922',
    courseTitle: 'Generative AI & LLM Systems Professional',
    schoolName: 'School of Artificial Intelligence',
    startDate: 'Jan 15, 2026',
    finishDate: 'May 10, 2026',
    finalScore: 97,
    grade: 'High Distinction',
    verificationStatus: 'Verified on Blockchain',
  },
  {
    id: 'CERT-502',
    certificateId: 'DAC-CERT-2026-CYBER-412',
    studentName: 'Ermias Berhanu',
    studentEmail: 'ermias.b@cybersec.et',
    studentPhone: '+251922776633',
    courseTitle: 'Ethical Hacking & Defensive SOC Operations',
    schoolName: 'School of Cybersecurity',
    startDate: 'Feb 01, 2026',
    finishDate: 'May 25, 2026',
    finalScore: 94,
    grade: 'Distinction',
    verificationStatus: 'Verified on Blockchain',
  },
  {
    id: 'CERT-503',
    certificateId: 'DAC-CERT-2026-SE-309',
    studentName: 'Hiwot Alemu Tefera',
    studentEmail: 'hiwot.alemu@gmail.com',
    studentPhone: '+251933665544',
    courseTitle: 'Enterprise Full-Stack & Cloud Architecture',
    schoolName: 'School of Software Engineering',
    startDate: 'Jan 10, 2026',
    finishDate: 'Jun 05, 2026',
    finalScore: 98,
    grade: 'High Distinction',
    verificationStatus: 'Verified on Blockchain',
  },
  {
    id: 'CERT-504',
    certificateId: 'DAC-CERT-2026-DS-228',
    studentName: 'Binyam Worku',
    studentEmail: 'binyam.worku@stat.et',
    studentPhone: '+251944554433',
    courseTitle: 'Applied Enterprise Data Science & Big Data',
    schoolName: 'School of Data Science',
    startDate: 'Feb 15, 2026',
    finishDate: 'May 30, 2026',
    finalScore: 89,
    grade: 'Pass',
    verificationStatus: 'Verified on Blockchain',
  },
  {
    id: 'CERT-505',
    certificateId: 'DAC-CERT-2026-DT-114',
    studentName: 'Genet Mengistu',
    studentEmail: 'genet.m@govtech.gov.et',
    studentPhone: '+251955443322',
    courseTitle: 'Executive Leadership in Digital Transformation',
    schoolName: 'School of Digital Transformation',
    startDate: 'Mar 01, 2026',
    finishDate: 'Apr 26, 2026',
    finalScore: 95,
    grade: 'High Distinction',
    verificationStatus: 'Verified on Blockchain',
  },
];

const SEED_PURCHASES: CoursePurchase[] = [
  {
    id: 'TXN-9021',
    studentName: 'Liya Kassa Mengistu',
    studentEmail: 'liya.kassa@gmail.com',
    courseTitle: 'Ethical Hacking & Defensive SOC Operations',
    schoolName: 'School of Cybersecurity',
    amountBirr: 48000,
    paymentMethod: 'Telebirr',
    purchaseDate: 'Sep 21, 2026',
    status: 'Completed',
  },
  {
    id: 'TXN-9022',
    studentName: 'Dawit Kebede Tadesse',
    studentEmail: 'dawit.kebede@outlook.com',
    courseTitle: 'Generative AI & LLM Systems Professional',
    schoolName: 'School of Artificial Intelligence',
    amountBirr: 48000,
    paymentMethod: 'CBE Birr',
    purchaseDate: 'Sep 20, 2026',
    status: 'Completed',
  },
  {
    id: 'TXN-9023',
    studentName: 'Mohammedamin Nur',
    studentEmail: 'mohammedamin.nur@gmail.com',
    courseTitle: 'Enterprise Full-Stack & Cloud Architecture',
    schoolName: 'School of Software Engineering',
    amountBirr: 54000,
    paymentMethod: 'Telebirr',
    purchaseDate: 'Sep 19, 2026',
    status: 'Completed',
  },
  {
    id: 'TXN-9024',
    studentName: 'Selamawit Hailu',
    studentEmail: 'selamawit.h@yahoo.com',
    courseTitle: 'Applied Enterprise Data Science & Big Data',
    schoolName: 'School of Data Science',
    amountBirr: 45600,
    paymentMethod: 'Direct Bank Transfer (CBE)',
    purchaseDate: 'Sep 18, 2026',
    status: 'Completed',
  },
  {
    id: 'TXN-9025',
    studentName: 'Betelhem Tadesse',
    studentEmail: 'betelhem.t@techafrica.org',
    courseTitle: 'Executive Leadership in Digital Transformation',
    schoolName: 'School of Digital Transformation',
    amountBirr: 60000,
    paymentMethod: 'Telebirr',
    purchaseDate: 'Sep 17, 2026',
    status: 'Completed',
  },
  {
    id: 'TXN-9026',
    studentName: 'Yared Assefa',
    studentEmail: 'yared.assefa@gmail.com',
    courseTitle: 'Multi-Cloud Infrastructure & Kubernetes',
    schoolName: 'School of Cloud Computing',
    amountBirr: 50400,
    paymentMethod: 'CBE Birr',
    purchaseDate: 'Sep 16, 2026',
    status: 'Completed',
  },
];

export default function AdminDashboardPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  // States
  const [situations, setSituations] = useState<StudentSituation[]>(SEED_SITUATIONS);
  const [carts, setCarts] = useState<ProspectiveCartItem[]>(SEED_PROSPECTIVE_CARTS);
  const [certifications, setCertifications] = useState<CertifiedStudent[]>(SEED_CERTIFIED_STUDENTS);
  const [purchases, setPurchases] = useState<CoursePurchase[]>(SEED_PURCHASES);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterSituation, setFilterSituation] = useState<string>('all');
  const [actionNotice, setActionNotice] = useState<string>('');

  // Admin Password Management State
  const { user, changePassword } = useAuth();
  const [adminCurrentPassword, setAdminCurrentPassword] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [showAdminCurrentPass, setShowAdminCurrentPass] = useState(false);
  const [showAdminNewPass, setShowAdminNewPass] = useState(false);
  const [adminPasswordSuccess, setAdminPasswordSuccess] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');

  // Sync admin current password
  useEffect(() => {
    if (user?.email) {
      try {
        const users = JSON.parse(localStorage.getItem('dac_registered_users') || '[]');
        const found = users.find((u: any) => u.email.toLowerCase() === user.email.toLowerCase());
        if (found && found.password) {
          setAdminCurrentPassword(found.password);
        } else {
          setAdminCurrentPassword('AdminPassword@2026');
        }
      } catch (e) {
        setAdminCurrentPassword('AdminPassword@2026');
      }
    }
  }, [user]);

  const handleAdminPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPasswordError('');
    setAdminPasswordSuccess('');

    if (!adminNewPassword.trim()) {
      setAdminPasswordError('Please enter a new password.');
      return;
    }
    if (!/\d/.test(adminNewPassword)) {
      setAdminPasswordError('New password must contain at least one numeric digit (0-9).');
      return;
    }
    if (adminNewPassword.length < 6) {
      setAdminPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (!/[A-Z]/.test(adminNewPassword)) {
      setAdminPasswordError('New password must contain at least one capital letter (A-Z).');
      return;
    }
    if (!/[a-z]/.test(adminNewPassword)) {
      setAdminPasswordError('New password must contain at least one small letter (a-z).');
      return;
    }
    if (!/[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(adminNewPassword)) {
      setAdminPasswordError('New password must contain at least one special symbol or hashtag (e.g. @, $, #).');
      return;
    }

    const res = changePassword(adminCurrentPassword, adminNewPassword.trim());
    if (!res.success) {
      setAdminPasswordError(res.message);
      return;
    }

    setAdminCurrentPassword(adminNewPassword.trim());
    setAdminNewPassword('');
    setAdminPasswordSuccess('Administrator password updated and securely saved!');
    setTimeout(() => setAdminPasswordSuccess(''), 5000);
  };

  // Update active tab when URL changes
  useEffect(() => {
    const tabParam = searchParams?.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const storedPurchases = localStorage.getItem('dac_course_purchases');
      if (storedPurchases) setPurchases(JSON.parse(storedPurchases));

      const storedSituations = localStorage.getItem('dac_student_situations');
      if (storedSituations) setSituations(JSON.parse(storedSituations));

      const storedCarts = localStorage.getItem('dac_prospective_carts');
      if (storedCarts) setCarts(JSON.parse(storedCarts));

      const storedCerts = localStorage.getItem('dac_student_certifications');
      if (storedCerts) setCertifications(JSON.parse(storedCerts));
    } catch (e) {
      console.error('Storage sync error', e);
    }
  }, []);

  const showFeedback = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(''), 3500);
  };

  // Metrics
  const totalRevenueBirr = purchases.reduce((sum, p) => sum + (Number(p.amountBirr) || 0), 0);
  const totalStudentsEnrolled = situations.length + 641; // Total institutional enrolled count
  const averageParticipation = Math.round(
    situations.reduce((sum, s) => sum + s.participationRate, 0) / situations.length
  );
  const atRiskCount = situations.filter((s) => s.situation === 'At-Risk' || s.situation === 'Needs Attention').length;

  return (
    <div className="space-y-8">
      {/* Top Institutional Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#00C2FF]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/30">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              Institutional Administration Console
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              Whitelist Quota: 2 Active / 1 Slot Available
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Campus Executive Management Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            Live institutional oversight for student participation, learning progress, prospective cart conversions, certification credentials, and revenue in Ethiopian Birr.
          </p>
        </div>

        {/* Admin Badges */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 relative z-10">
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Authorized Admin</div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5 justify-end">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Amin Suleman & Murad Sufiyan
            </div>
            <div className="text-[11px] text-slate-400 font-mono">+251911520119 • +251960405019</div>
          </div>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs text-emerald-300 animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice('')} className="text-emerald-400 hover:text-white font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-bold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Dashboard (Student Participation & Situation)</span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'courses'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Enrollments & Learning Progress</span>
        </button>

        <button
          onClick={() => setActiveTab('cart')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'cart'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Cart Tracker & Lead Analysis ({carts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'certificates'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Certification Registry ({certifications.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'transactions'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Course Sales in Birr ({purchases.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'settings'
              ? 'bg-[#00C2FF] text-[#0A2540] shadow-md shadow-[#00C2FF]/20'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Admin Whitelist (1 to 3 Max)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DASHBOARD (STUDENT PARTICIPATION & SITUATION) */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Participation Overview Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="p-5 bg-slate-900/90 border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">{totalStudentsEnrolled}</div>
                <div className="text-xs text-slate-400">Total Enrolled Students</div>
              </div>
            </Card>

            <Card className="p-5 bg-slate-900/90 border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Percent className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">{averageParticipation}%</div>
                <div className="text-xs text-slate-400">Average Student Participation</div>
              </div>
            </Card>

            <Card className="p-5 bg-slate-900/90 border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">88.4%</div>
                <div className="text-xs text-slate-400">Course Completion Rate</div>
              </div>
            </Card>

            <Card className="p-5 bg-slate-900/90 border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-black text-white">{atRiskCount}</div>
                <div className="text-xs text-slate-400">Academic Situations Flagged</div>
              </div>
            </Card>
          </div>

          {/* Student Situations & Participation Ledger */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#00C2FF]" />
                  Student Participation & Academic Situation Roster
                </h3>
                <p className="text-xs text-slate-400">
                  Live tracking of individual student engagement, attendance records, current learning progress, and academic standing.
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by student name or course..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 outline-none focus:border-[#00C2FF] w-60"
                  />
                </div>

                <select
                  value={filterSituation}
                  onChange={(e) => setFilterSituation(e.target.value)}
                  className="p-1.5 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white outline-none focus:border-[#00C2FF]"
                >
                  <option value="all">All Situations</option>
                  <option value="Fast-Tracker">Fast-Tracker</option>
                  <option value="Active & On Track">Active & On Track</option>
                  <option value="Lab In-Progress">Lab In-Progress</option>
                  <option value="Needs Attention">Needs Attention</option>
                  <option value="At-Risk">At-Risk</option>
                </select>
              </div>
            </div>

            {/* Situation Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-4">Student Info</th>
                      <th className="p-4">Enrolled Course & School</th>
                      <th className="p-4">Current Situation</th>
                      <th className="p-4">Participation & Attendance</th>
                      <th className="p-4">Learning Progress</th>
                      <th className="p-4">Last Active</th>
                      <th className="p-4 text-right">Admin Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {situations
                      .filter((s) => {
                        const matchesSearch =
                          s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.email.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesFilter = filterSituation === 'all' || s.situation === filterSituation;
                        return matchesSearch && matchesFilter;
                      })
                      .map((stu) => {
                        const situationBadge =
                          stu.situation === 'Fast-Tracker'
                            ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            : stu.situation === 'Active & On Track'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : stu.situation === 'Lab In-Progress'
                            ? 'bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30'
                            : stu.situation === 'Needs Attention'
                            ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

                        return (
                          <tr key={stu.id} className="hover:bg-slate-800/40 transition">
                            <td className="p-4">
                              <div className="font-bold text-white">{stu.name}</div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3 text-slate-500" /> {stu.email}
                              </div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                                <Phone className="w-3 h-3 text-slate-500" /> {stu.phone}
                              </div>
                            </td>

                            <td className="p-4">
                              <div className="font-semibold text-white">{stu.course}</div>
                              <div className="text-[11px] text-[#00C2FF] mt-0.5">{stu.school}</div>
                              <div className="text-[10px] text-slate-400">Started: {stu.startDate}</div>
                            </td>

                            <td className="p-4">
                              <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${situationBadge}`}>
                                {stu.situation}
                              </span>
                            </td>

                            <td className="p-4">
                              <div className="font-bold text-white">{stu.participationRate}% Participation</div>
                              <div className="text-[11px] text-slate-400">{stu.attendance}</div>
                            </td>

                            <td className="p-4 min-w-[180px]">
                              <div className="flex justify-between items-center text-[11px] mb-1">
                                <span className="text-slate-300 truncate max-w-[130px]" title={stu.currentModule}>
                                  {stu.currentModule}
                                </span>
                                <span className="font-bold text-[#00C2FF]">{stu.progressPercent}%</span>
                              </div>
                              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] h-1.5 rounded-full"
                                  style={{ width: `${stu.progressPercent}%` }}
                                />
                              </div>
                            </td>

                            <td className="p-4 text-slate-400 text-[11px] whitespace-nowrap">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-slate-500" />
                                {stu.lastActive}
                              </div>
                            </td>

                            <td className="p-4 text-right">
                              <button
                                onClick={() => showFeedback(`Academic check-in message dispatched to ${stu.name} (${stu.phone})`)}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-[#00C2FF] hover:text-[#0A2540] text-slate-300 text-[11px] font-bold transition border border-slate-700"
                              >
                                Send Check-in
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COURSE ENROLLMENTS ("MY COURSES" PLACE FOR ADMIN) */}
      {/* ========================================================================= */}
      {activeTab === 'courses' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#00C2FF]" />
              Course Sales Volume & Active Student Learning Details
            </h3>
            <p className="text-xs text-slate-400">
              Complete breakdown of how many students bought each course across all 8 academic schools, with learning progress and enrolled student records.
            </p>
          </div>

          {/* How many students bought each course - Aggregate Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {SCHOOLS_CATALOG.map((school) => {
              const program = school.programs[0];
              // Simulated realistic enrollment count per course
              const buyersCount =
                school.slug === 'ai' ? 142 :
                school.slug === 'cybersecurity' ? 118 :
                school.slug === 'software' ? 125 :
                school.slug === 'data-science' ? 95 :
                school.slug === 'cloud' ? 84 :
                school.slug === 'networking' ? 76 :
                school.slug === 'digital-transformation' ? 42 : 56;

              const totalBirr = buyersCount * (program?.priceETB || 48000);

              return (
                <Card key={school.id} className="p-5 bg-slate-900/90 border-slate-800 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-[#00C2FF] uppercase tracking-wider">
                      {school.title}
                    </span>
                    <h4 className="text-sm font-bold text-white line-clamp-2">
                      {program?.name || school.title}
                    </h4>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Students Bought:</span>
                      <strong className="text-emerald-400 font-mono text-sm">{buyersCount} Students</strong>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Course Price:</span>
                      <span className="text-slate-300 font-mono">{program?.priceETB?.toLocaleString()} ETB</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Total Revenue:</span>
                      <strong className="text-[#00C2FF] font-mono">{totalBirr.toLocaleString()} ETB</strong>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Detailed Student Learning Roster */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#16E0BD]" />
              Detailed Student Learning Registry (What Each Student Is Learning)
            </h4>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-4">Student Full Name</th>
                      <th className="p-4">Contact Info</th>
                      <th className="p-4">Course Enrolled</th>
                      <th className="p-4">What They Are Learning Now</th>
                      <th className="p-4">Progress (%)</th>
                      <th className="p-4">Enrolled Date</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {situations.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-4 font-bold text-white">{item.name}</td>
                        <td className="p-4 text-[11px] space-y-0.5">
                          <div className="text-slate-300">{item.email}</div>
                          <div className="text-slate-400 font-mono">{item.phone}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-white">{item.course}</div>
                          <div className="text-[10px] text-[#00C2FF]">{item.school}</div>
                        </td>
                        <td className="p-4 font-medium text-slate-200">
                          {item.currentModule}
                        </td>
                        <td className="p-4 min-w-[140px]">
                          <div className="flex justify-between items-center text-[11px] mb-1 font-mono">
                            <span>{item.progressPercent}%</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] h-1.5 rounded-full"
                              style={{ width: `${item.progressPercent}%` }}
                            />
                          </div>
                        </td>
                        <td className="p-4 text-slate-400 text-[11px] whitespace-nowrap">{item.startDate}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Learning Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PROSPECTIVE CARTS (STUDENTS WHO ADDED TO CART TO BUY) */}
      {/* ========================================================================= */}
      {activeTab === 'cart' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#00C2FF]" />
              Prospective Cart Tracker & Conversion Analytics
            </h3>
            <p className="text-xs text-slate-400">
              Students who added courses to their shopping cart to purchase. Analyze high-intent leads, abandoned checkouts, and follow up directly via phone or email.
            </p>
          </div>

          {/* Cart Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-white">{carts.length + 18}</div>
              <div className="text-xs text-slate-400 mt-1">Total Active Prospective Carts</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-emerald-400 font-mono">246,000 ETB</div>
              <div className="text-xs text-slate-400 mt-1">Current Cart Value Pipeline</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-[#00C2FF]">74.8%</div>
              <div className="text-xs text-slate-400 mt-1">Cart-to-Enrollment Conversion</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-amber-400">5 High Intent</div>
              <div className="text-xs text-slate-400 mt-1">Requiring Payment Assistance</div>
            </Card>
          </div>

          {/* Cart Leads Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
            <div className="p-4 bg-slate-800/80 border-b border-slate-800 flex justify-between items-center">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Prospective Student Cart Leads Roster
              </h4>
              <button
                onClick={() => showFeedback('Dispatched bulk Telebirr payment reminders to all active carts.')}
                className="px-3 py-1.5 rounded-lg bg-[#00C2FF] text-[#0A2540] text-xs font-bold hover:brightness-110 transition"
              >
                Send Payment Reminders (All)
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Contact (Email & Phone)</th>
                    <th className="p-4">Course in Cart</th>
                    <th className="p-4">Cart Value (ETB / USD)</th>
                    <th className="p-4">Date Added</th>
                    <th className="p-4">Cart Status</th>
                    <th className="p-4 text-right">Conversion Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {carts.map((cart) => (
                    <tr key={cart.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4 font-bold text-white">{cart.studentName}</td>
                      <td className="p-4 space-y-0.5">
                        <div className="text-slate-300">{cart.studentEmail}</div>
                        <div className="text-slate-400 font-mono">{cart.studentPhone}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white">{cart.courseTitle}</div>
                        <div className="text-[10px] text-[#00C2FF]">{cart.schoolName}</div>
                      </td>
                      <td className="p-4 font-mono font-bold text-emerald-400">
                        {cart.amountBirr.toLocaleString()} ETB (${cart.amountUSD})
                      </td>
                      <td className="p-4 text-slate-400 text-[11px]">{cart.dateAdded}</td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            cart.status.includes('In Cart')
                              ? 'bg-amber-400/15 text-amber-300 border-amber-400/30'
                              : cart.status.includes('Abandoned')
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              : 'bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30'
                          }`}
                        >
                          {cart.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => showFeedback(`Telebirr quick-payment link sent to ${cart.studentName} (${cart.studentPhone})`)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 hover:text-[#0A2540] text-emerald-300 text-[11px] font-bold transition border border-emerald-500/30"
                        >
                          Send Telebirr Link
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CERTIFICATES LEDGER (WHO TOOK CERTIFICATION WITH DATES) */}
      {/* ========================================================================= */}
      {activeTab === 'certificates' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#00C2FF]" />
              Institutional Certification & Graduate Credentials Registry
            </h3>
            <p className="text-xs text-slate-400">
              Official record of all students who successfully completed their programs and received certified diplomas, including exact start dates, graduation dates, and scores.
            </p>
          </div>

          {/* Certification Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-white">{certifications.length + 179}</div>
              <div className="text-xs text-slate-400 mt-1">Total Certified Graduates</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-emerald-400">95.2%</div>
              <div className="text-xs text-slate-400 mt-1">Average Graduation Score</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-[#00C2FF]">100%</div>
              <div className="text-xs text-slate-400 mt-1">Digital Blockchain Verification</div>
            </Card>
            <Card className="p-5 bg-slate-900/90 border-slate-800">
              <div className="text-2xl font-black text-purple-400">62 Distinctions</div>
              <div className="text-xs text-slate-400 mt-1">Top-Tier Academic Honors</div>
            </Card>
          </div>

          {/* Certified Students Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Certificate ID</th>
                    <th className="p-4">Graduate Name & Contact</th>
                    <th className="p-4">Program Certified</th>
                    <th className="p-4">When Started</th>
                    <th className="p-4">When Finished</th>
                    <th className="p-4">Final Score & Grade</th>
                    <th className="p-4">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {certifications.map((cert) => (
                    <tr key={cert.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4 font-mono font-bold text-[#00C2FF]">{cert.certificateId}</td>
                      <td className="p-4">
                        <div className="font-bold text-white">{cert.studentName}</div>
                        <div className="text-[11px] text-slate-400">{cert.studentEmail}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{cert.studentPhone}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white">{cert.courseTitle}</div>
                        <div className="text-[10px] text-[#00C2FF]">{cert.schoolName}</div>
                      </td>
                      <td className="p-4 text-slate-300 font-mono text-[11px]">{cert.startDate}</td>
                      <td className="p-4 text-emerald-400 font-mono font-bold text-[11px]">{cert.finishDate}</td>
                      <td className="p-4">
                        <div className="font-bold text-white font-mono">{cert.finalScore}%</div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 font-bold border border-purple-500/30">
                          {cert.grade}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {cert.verificationStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: TRANSACTIONS & REVENUE IN BIRR */}
      {/* ========================================================================= */}
      {activeTab === 'transactions' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#00C2FF]" />
                Course Purchase & Tuition Ledger (in Ethiopian Birr)
              </h3>
              <p className="text-xs text-slate-400">
                Detailed record of who bought each course, the exact amount paid in Birr, payment method (Telebirr, CBE Birr), and date.
              </p>
            </div>

            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-right">
              <div className="text-[10px] uppercase text-emerald-400 font-bold">Total Tuition Collected</div>
              <div className="text-xl font-black text-white font-mono">
                {totalRevenueBirr.toLocaleString()} ETB
              </div>
            </div>
          </div>

          {/* Purchases Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-4">Invoice ID</th>
                    <th className="p-4">Student Buyer</th>
                    <th className="p-4">Course & School</th>
                    <th className="p-4">Amount Paid in Birr</th>
                    <th className="p-4">Payment Method</th>
                    <th className="p-4">Payment Date</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {purchases.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4 font-mono font-bold text-[#00C2FF]">{p.id}</td>
                      <td className="p-4">
                        <div className="font-bold text-white">{p.studentName}</div>
                        <div className="text-[11px] text-slate-400">{p.studentEmail}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-white">{p.courseTitle}</div>
                        <div className="text-[10px] text-[#00C2FF]">{p.schoolName}</div>
                      </td>
                      <td className="p-4 font-mono font-black text-emerald-400 text-sm">
                        {p.amountBirr.toLocaleString()} ETB
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 border border-slate-700 text-[11px] font-medium">
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 text-[11px]">{p.purchaseDate}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: ADMIN WHITELIST & SECURITY SETTINGS */}
      {/* ========================================================================= */}
      {activeTab === 'settings' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              Institutional Administrator Whitelist (1 to 3 Maximum)
            </h3>
            <p className="text-xs text-slate-400">
              Strict governance policy: Only 1 up to 3 authorized institutional administrators are permitted. Without these verified credentials, no other user can access or register for the admin console.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Admin 1: Amin Suleman */}
            <Card className="p-6 bg-slate-900/90 border-amber-400/40 relative overflow-hidden shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  Admin Slot #1 (Active)
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="space-y-3 mt-4">
                <div>
                  <h4 className="text-base font-black text-white">Amin Suleman</h4>
                  <p className="text-xs text-[#00C2FF] font-semibold">Managing Director & Co-Founder</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <strong className="text-white">Verified Institutional Administrator</strong>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>+251911520119</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Full Institutional Admin Rights
                </div>
              </div>
            </Card>

            {/* Admin 2: Murad Sufiyan */}
            <Card className="p-6 bg-slate-900/90 border-[#00C2FF]/40 relative overflow-hidden shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] border border-[#00C2FF]/30">
                  Admin Slot #2 (Active)
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="space-y-3 mt-4">
                <div>
                  <h4 className="text-base font-black text-white">Murad Sufiyan</h4>
                  <p className="text-xs text-[#00C2FF] font-semibold">Executive Vice President & Co-Founder</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <strong className="text-white">Verified Institutional Administrator</strong>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>+251960405019</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> Full Institutional Admin Rights
                </div>
              </div>
            </Card>

            {/* Admin 3: Reserved for Future */}
            <Card className="p-6 bg-slate-900/40 border-slate-800 border-dashed relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Admin Slot #3 (Reserved)
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              </div>

              <div className="space-y-2 my-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/60 text-slate-500 flex items-center justify-center mx-auto border border-slate-700">
                  <Plus className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-300">Future Administrator Slot</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Reserved for institutional expansion. Will be unlocked when the 3rd executive administrator is appointed.
                </p>
              </div>

              <div className="text-[11px] text-center text-slate-400 font-mono pt-3 border-t border-slate-800/80">
                Quota: 2/3 Filled
              </div>
            </Card>
          </div>

          {/* Administrator Password & Security Settings */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#00C2FF]" />
                  <span>Executive Administrator Password & Security</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update your institutional administrative password. Requires at least one numeric digit (0-9).
                </p>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] border border-[#00C2FF]/30 font-bold">
                Role: Admin
              </span>
            </div>

            {adminPasswordError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2 text-xs text-rose-300 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{adminPasswordError}</span>
              </div>
            )}

            {adminPasswordSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-xs text-emerald-300 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{adminPasswordSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAdminPasswordChange} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">Current Admin Password</label>
                  <div className="relative">
                    <input
                      type={showAdminCurrentPass ? 'text' : 'password'}
                      value={adminCurrentPassword}
                      onChange={(e) => setAdminCurrentPassword(e.target.value)}
                      className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminCurrentPass(!showAdminCurrentPass)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                    >
                      {showAdminCurrentPass ? <EyeOff className="w-4 h-4 text-[#00C2FF]" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1.5">
                    New Admin Password <span className="text-[#00C2FF] font-mono">(Requires 0-9)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showAdminNewPass ? 'text' : 'password'}
                      value={adminNewPassword}
                      onChange={(e) => setAdminNewPassword(e.target.value)}
                      placeholder="Enter new password with 0-9"
                      className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminNewPass(!showAdminNewPass)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                    >
                      {showAdminNewPass ? <EyeOff className="w-4 h-4 text-[#00C2FF]" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Requirement badge */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <span className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-medium ${/\d/.test(adminNewPassword) ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                  <Check className="w-3 h-3" /> Number (0-9) Required
                </span>
                <span className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-medium ${adminNewPassword.length >= 6 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                  <Check className="w-3 h-3" /> Min 6 chars
                </span>
                <span className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-medium ${/[A-Z]/.test(adminNewPassword) ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                  <Check className="w-3 h-3" /> Uppercase (A-Z)
                </span>
                <span className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-medium ${/[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(adminNewPassword) ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                  <Check className="w-3 h-3" /> Symbol (@ $ #)
                </span>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs shadow-lg shadow-[#00C2FF]/20"
                >
                  Save New Admin Password
                </Button>
              </div>
            </form>
          </div>

          {/* Whitelist Security Rule Callout */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-amber-400/30 space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <AlertCircle className="w-4 h-4" />
              Active System Whitelist Enforcement
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              The application layer strictly rejects any attempt by unauthorized users to register or authenticate into the administrator role. You cannot register or sign in as an Admin if you are not an authorized institutional executive.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
