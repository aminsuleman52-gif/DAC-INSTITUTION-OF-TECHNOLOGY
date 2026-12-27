'use client';

import React, { Suspense } from 'react';
import { Award, BookOpen, ClipboardCheck, Settings } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { PortalSidebarShell, type SidebarNavItem } from '@/components/portal/PortalSidebarShell';

function SmeSidebarLayoutInner({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();

  const navItems: SidebarNavItem[] = [
    { label: 'Curriculum Reviews', href: `/${locale}/sme`, icon: Award, exact: true },
    { label: 'Course Audits', href: `/${locale}/sme?tab=courses`, icon: BookOpen },
    { label: 'Assessment QA', href: `/${locale}/sme?tab=assessments`, icon: ClipboardCheck },
    { label: 'Account Settings', href: `/${locale}/sme/settings`, icon: Settings },
  ];

  return (
    <PortalSidebarShell
      portalTitle="SME Dashboard"
      portalSubtitle="Subject Matter Expert"
      roleDescription="Curriculum Quality Assurance & Technical Standards Auditing"
      signOutLabel="Sign Out SME"
      accent="orange"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

export default function SmePortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061322] p-8 text-xs text-slate-400">Loading SME Portal...</div>}>
      <SmeSidebarLayoutInner>{children}</SmeSidebarLayoutInner>
    </Suspense>
  );
}
