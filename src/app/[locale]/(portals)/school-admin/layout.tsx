'use client';

import React, { Suspense } from 'react';
import { Building2, FileCheck2, ShieldCheck, BookOpen, Settings } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { PortalSidebarShell, type SidebarNavItem } from '@/components/portal/PortalSidebarShell';

function SchoolAdminSidebarLayoutInner({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();

  const navItems: SidebarNavItem[] = [
    { label: 'School Overview', href: `/${locale}/school-admin`, icon: Building2, exact: true },
    { label: 'Admissions Pipeline', href: `/${locale}/school-admin?tab=admissions`, icon: FileCheck2 },
    { label: 'Guardian Consents', href: `/${locale}/school-admin?tab=consents`, icon: ShieldCheck },
    { label: 'School Programs', href: `/${locale}/school-admin?tab=programs`, icon: BookOpen },
    { label: 'Account Settings', href: `/${locale}/school-admin/settings`, icon: Settings },
  ];

  return (
    <PortalSidebarShell
      portalTitle="School Admin"
      portalSubtitle="Academic Operations"
      roleDescription="Academic School Administration, Admissions & Safeguarding"
      signOutLabel="Sign Out School Admin"
      accent="rose"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

export default function SchoolAdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061322] p-8 text-xs text-slate-400">Loading School Admin Portal...</div>}>
      <SchoolAdminSidebarLayoutInner>{children}</SchoolAdminSidebarLayoutInner>
    </Suspense>
  );
}
