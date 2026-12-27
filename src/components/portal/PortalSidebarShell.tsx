'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  LogOut,
  Menu,
  X,
  Sparkles,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface PortalSidebarShellProps {
  portalTitle: string;
  portalSubtitle: string;
  roleDescription: string;
  signOutLabel?: string;
  accent?: 'cyan' | 'emerald' | 'amber' | 'orange' | 'rose';
  navItems: SidebarNavItem[];
  children: React.ReactNode;
}

const ACCENT_STYLES: Record<
  NonNullable<PortalSidebarShellProps['accent']>,
  { subtitle: string; active: string; icon: string }
> = {
  cyan: {
    subtitle: 'text-[#00C2FF]',
    active: 'bg-gradient-to-r from-[#00C2FF]/20 to-[#16E0BD]/10 text-white font-bold border border-[#00C2FF]/35 shadow-lg shadow-[#00C2FF]/10',
    icon: 'text-[#00C2FF]',
  },
  emerald: {
    subtitle: 'text-[#16E0BD]',
    active: 'bg-gradient-to-r from-[#16E0BD]/20 to-[#00C2FF]/10 text-white font-bold border border-[#16E0BD]/35 shadow-lg shadow-[#16E0BD]/10',
    icon: 'text-[#16E0BD]',
  },
  amber: {
    subtitle: 'text-amber-300',
    active: 'bg-gradient-to-r from-amber-400/20 to-[#00C2FF]/10 text-white font-bold border border-amber-400/35 shadow-lg shadow-amber-400/10',
    icon: 'text-amber-400',
  },
  orange: {
    subtitle: 'text-orange-300',
    active: 'bg-gradient-to-r from-orange-400/20 to-amber-400/10 text-white font-bold border border-orange-400/35 shadow-lg shadow-orange-400/10',
    icon: 'text-orange-400',
  },
  rose: {
    subtitle: 'text-rose-300',
    active: 'bg-gradient-to-r from-rose-400/20 to-[#00C2FF]/10 text-white font-bold border border-rose-400/35 shadow-lg shadow-rose-400/10',
    icon: 'text-rose-400',
  },
};

export function PortalSidebarShell({
  portalTitle,
  portalSubtitle,
  roleDescription,
  signOutLabel = 'Sign Out',
  accent = 'cyan',
  navItems,
  children,
}: PortalSidebarShellProps) {
  const { locale, localeCode, changeLocale } = useTranslation();
  const { user, logout } = useAuth();
  const pathname = usePathname() || '';
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const styles = ACCENT_STYLES[accent];
  const currentTab = searchParams?.get('tab');
  const currentSection = searchParams?.get('section');

  const isNavItemActive = (item: SidebarNavItem): boolean => {
    const [targetPath, targetQuery] = item.href.split('?');
    if (targetQuery) {
      const params = new URLSearchParams(targetQuery);
      const qTab = params.get('tab');
      const qSection = params.get('section');
      if (qTab) return pathname === targetPath && currentTab === qTab;
      if (qSection) return pathname === targetPath && currentSection === qSection;
    }
    if (item.exact) {
      return pathname === targetPath && !currentTab && !currentSection;
    }
    return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  };

  const handleSignOut = async () => {
    await logout();
    router.push(`/${locale}/login`);
    router.refresh();
  };

  const sidebarContent = (
    <>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-black px-1.5 py-1 border border-emerald-400/30 shrink-0">
              <img
                src="/branding/dac-logo.png"
                alt="DAC Logo"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div>
              <div className="font-extrabold text-white text-sm tracking-tight">{portalTitle}</div>
              <div className={`text-[10px] font-medium flex items-center gap-1 ${styles.subtitle}`}>
                <Sparkles className="w-3 h-3" /> {portalSubtitle}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close portal menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex flex-col space-y-1 text-xs font-semibold">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-xl flex items-center gap-3 transition ${
                  active
                    ? styles.active
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? styles.icon : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
            <UserCheck className={`w-3.5 h-3.5 shrink-0 ${styles.icon}`} />
            <span className="truncate">{user?.name || portalTitle}</span>
          </div>
          {user?.email && (
            <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
          )}
          <div className="text-[10px] text-slate-500 leading-tight">{roleDescription}</div>
        </div>
      </div>

      <div className="space-y-2.5 pt-5 border-t border-slate-800/80">
        <div className="flex items-center justify-between gap-2 px-1">
          <LanguageSwitcher currentLocale={localeCode} onSelectLocale={changeLocale} />
          <ThemeToggle />
        </div>
        {user?.role === 'student' && (
          <Link
            href={`/${locale}/courses`}
            onClick={() => setMobileOpen(false)}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-2 p-2 rounded-xl hover:bg-slate-800/50 transition"
          >
            <BookOpen className="w-4 h-4 text-slate-500" /> Browse Course Catalog
          </Link>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full text-xs text-slate-400 hover:text-rose-400 flex items-center gap-2 p-2 rounded-xl hover:bg-rose-500/10 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> {signOutLabel}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#061322] flex flex-col md:flex-row text-slate-200">
      {/* Mobile Sidebar Bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#0A2540]/90 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="font-extrabold text-white text-sm">{portalTitle}</span>
          <span className={`text-[10px] font-semibold ${styles.subtitle}`}>• {portalSubtitle}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5"
        >
          <Menu className="w-4 h-4" /> Dashboard Menu
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0A2540] border-r border-slate-800 p-5 flex flex-col justify-between overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Left Sidebar Dashboard */}
      <aside className="hidden md:flex md:w-64 lg:w-68 bg-[#0A2540]/90 backdrop-blur-xl border-r border-slate-800 p-5 flex-col justify-between shrink-0 sticky top-0 max-h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-6 md:p-8 lg:p-10 overflow-y-auto min-w-0">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
