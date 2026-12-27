'use client';

import React, { Suspense } from 'react';
import {
  Home,
  BookOpen,
  FileText,
  CreditCard,
  Award,
  PlayCircle,
  Trophy,
  WalletCards,
  Settings,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { PortalSidebarShell, type SidebarNavItem } from '@/components/portal/PortalSidebarShell';

function StudentSidebarLayoutInner({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();

  const navItems: SidebarNavItem[] = [
    { label: 'Dashboard', href: `/${locale}/student`, icon: Home, exact: true },
    { label: 'My Courses', href: `/${locale}/student/courses`, icon: BookOpen },
    { label: 'Exams & Assignments', href: `/${locale}/student/assessments`, icon: FileText },
    { label: 'Billing & Receipts', href: `/${locale}/student/billing`, icon: CreditCard },
    { label: 'Certificates', href: `/${locale}/student/certificates`, icon: Award },
    { label: 'My Playlist', href: `/${locale}/student/playlist`, icon: PlayCircle },
    { label: 'Competitions', href: `/${locale}/student/competitions`, icon: Trophy },
    { label: 'Affiliate Program', href: `/${locale}/student/affiliate`, icon: WalletCards },
    { label: 'Account Settings', href: `/${locale}/student/settings`, icon: Settings },
  ];

  return (
    <PortalSidebarShell
      portalTitle="Student Portal"
      portalSubtitle="LMS Dashboard"
      roleDescription="Active Learner Workspace • Track Courses, Labs & Certificates"
      signOutLabel="Sign Out Student"
      accent="cyan"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061322] p-8 text-xs text-slate-400">Loading Student Portal...</div>}>
      <StudentSidebarLayoutInner>{children}</StudentSidebarLayoutInner>
    </Suspense>
  );
}
