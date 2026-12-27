'use client';

import React, { Suspense } from 'react';
import {
  BarChart3,
  PlusCircle,
  FileCheck2,
  Settings,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { PortalSidebarShell, type SidebarNavItem } from '@/components/portal/PortalSidebarShell';

function InstructorSidebarLayoutInner({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();

  const navItems: SidebarNavItem[] = [
    { label: 'Overview', href: `/${locale}/instructor`, icon: BarChart3, exact: true },
    { label: 'Course Builder', href: `/${locale}/instructor/course-builder`, icon: PlusCircle },
    { label: 'Grading Center', href: `/${locale}/instructor/grading`, icon: FileCheck2 },
    { label: 'Account Settings', href: `/${locale}/instructor/settings`, icon: Settings },
  ];

  return (
    <PortalSidebarShell
      portalTitle="Instructor Studio"
      portalSubtitle="Faculty Portal"
      roleDescription="Verified Institutional Faculty Fellow • Courses & Grading"
      signOutLabel="Sign Out Faculty"
      accent="emerald"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

export default function InstructorPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061322] p-8 text-xs text-slate-400">Loading Instructor Studio...</div>}>
      <InstructorSidebarLayoutInner>{children}</InstructorSidebarLayoutInner>
    </Suspense>
  );
}
