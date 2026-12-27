'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  Building2,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';
import type { UserRole } from '@/lib/authConfig';

interface RolePortalCard {
  role: UserRole;
  title: string;
  description: string;
  portalPath: string;
  icon: typeof Users;
  accentClass: string;
  iconBgClass: string;
  buttonClass: string;
}

const ROLE_CARDS: RolePortalCard[] = [
  {
    role: 'admin',
    title: 'Admin Dashboard',
    description: 'System administration, user permissions, payments & audit management',
    portalPath: '/admin',
    icon: Users,
    accentClass: 'hover:border-[#3B82F6]/60',
    iconBgClass: 'bg-blue-500/15 text-[#38BDF8] border-blue-500/30',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    role: 'student',
    title: 'Student Dashboard',
    description: 'Student portal for enrolled courses, classrooms, exams & certificates',
    portalPath: '/student',
    icon: GraduationCap,
    accentClass: 'hover:border-emerald-500/60',
    iconBgClass: 'bg-emerald-500/15 text-[#16E0BD] border-emerald-500/30',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    role: 'instructor',
    title: 'Instructor Dashboard',
    description: 'Faculty & teacher studio for building courses, exams & grading labs',
    portalPath: '/instructor',
    icon: BookOpen,
    accentClass: 'hover:border-purple-500/60',
    iconBgClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    role: 'sme',
    title: 'SME Dashboard',
    description: 'Subject Matter Expert portal for curriculum audits & quality reviews',
    portalPath: '/sme',
    icon: UserCheck,
    accentClass: 'hover:border-orange-500/60',
    iconBgClass: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    role: 'school_admin',
    title: 'School Admin Dashboard',
    description: 'School administration portal for admissions, consents & programs',
    portalPath: '/school-admin',
    icon: Building2,
    accentClass: 'hover:border-rose-500/60',
    iconBgClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    buttonClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
];

export default function RolePortalsHubPage() {
  const { locale } = useTranslation();
  const { user, isLoggedIn } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-[#00C2FF] text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" /> DITRI Digital Campus Portals
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          DITRI Institutional Portal
        </h1>
        <p className="text-sm text-slate-400">
          Choose your role to access your dedicated dashboard
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {ROLE_CARDS.map((card) => {
          const Icon = card.icon;
          const isCurrentRole = isLoggedIn && user?.role === card.role;
          const targetHref = isCurrentRole
            ? `/${locale}${card.portalPath}`
            : `/${locale}/login?role=${card.role}&next=${encodeURIComponent(`/${locale}${card.portalPath}`)}`;

          return (
            <div
              key={card.role}
              className={`p-7 rounded-2xl bg-slate-900/95 border border-slate-800 ${card.accentClass} transition-all shadow-xl flex flex-col items-center text-center justify-between space-y-6`}
            >
              <div className="space-y-3 flex flex-col items-center">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${card.iconBgClass}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-extrabold text-white">{card.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                  {card.description}
                </p>
              </div>

              <Link
                href={targetHref}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/20 transition ${card.buttonClass}`}
              >
                <span>{isCurrentRole ? 'Open Dashboard' : 'Get Started'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          );
        })}

        {/* Guardian / Parent Portal Card */}
        <div className="p-7 rounded-2xl bg-slate-900/95 border border-slate-800 hover:border-[#16E0BD]/60 transition-all shadow-xl flex flex-col items-center text-center justify-between space-y-6">
          <div className="space-y-3 flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl border bg-[#16E0BD]/15 text-[#16E0BD] border-[#16E0BD]/30 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-extrabold text-white">Parent &amp; Guardian Portal</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Authorized parent visibility for student attendance, grades &amp; School of Kids consent
            </p>
          </div>
          <Link
            href={`/${locale}/parent`}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white transition"
          >
            <span>Open Guardian Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
