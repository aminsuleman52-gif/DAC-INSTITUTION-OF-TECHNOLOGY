'use client';

import React, { Suspense } from 'react';
import {
  ShieldCheck,
  Activity,
  BookOpen,
  Users,
  ClipboardCheck,
  CreditCard,
  ShoppingBag,
  Award,
  Settings,
  FileCheck2,
  Lock,
  UserCheck,
  Building2,
  Star,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { PortalSidebarShell, type SidebarNavItem } from '@/components/portal/PortalSidebarShell';

function AdminSidebarLayoutInner({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();

  const navItems: SidebarNavItem[] = [
    { label: 'Overview & Analytics', href: `/${locale}/admin`, icon: ShieldCheck, exact: true },
    { label: 'Users & All Roles', href: `/${locale}/admin?tab=users`, icon: Users },
    { label: 'Academic Schools', href: `/${locale}/admin?tab=schools`, icon: Building2 },
    { label: 'SME Quality Audits', href: `/${locale}/admin?tab=sme`, icon: Star },
    { label: 'Courses & Enrollments', href: `/${locale}/admin?tab=courses`, icon: BookOpen },
    { label: 'Admissions Review', href: `/${locale}/admin?tab=admissions`, icon: FileCheck2 },
    { label: 'Guardian Consents', href: `/${locale}/admin?tab=consents`, icon: UserCheck },
    { label: 'Exams & Submissions', href: `/${locale}/admin?tab=assessments`, icon: ClipboardCheck },
    { label: 'Payments & Receipts', href: `/${locale}/admin?tab=transactions`, icon: CreditCard },
    { label: 'Prospective Carts', href: `/${locale}/admin?tab=cart`, icon: ShoppingBag },
    { label: 'Certificates Ledger', href: `/${locale}/admin?tab=certificates`, icon: Award },
    { label: 'Live Activity Feed', href: `/${locale}/admin?tab=activity`, icon: Activity },
    { label: 'System Audits', href: `/${locale}/admin/system-audits`, icon: Lock },
    { label: 'Admin Security', href: `/${locale}/admin?tab=settings`, icon: Settings },
  ];

  return (
    <PortalSidebarShell
      portalTitle="Admin Console"
      portalSubtitle="Executive Control"
      roleDescription="Full Oversight Across Admins, School Admins, SMEs, Instructors & Students"
      signOutLabel="Sign Out Admin"
      accent="amber"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#061322] p-8 text-xs text-slate-400">Loading Admin Console...</div>}>
      <AdminSidebarLayoutInner>{children}</AdminSidebarLayoutInner>
    </Suspense>
  );
}
