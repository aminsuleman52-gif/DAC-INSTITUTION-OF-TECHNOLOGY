'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  PlusCircle,
  FileCheck2,
  LogOut,
  Sparkles,
  Home,
  Settings,
  UserCheck,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

export default function InstructorPortalLayout({ children }: { children: React.ReactNode }) {
  const { locale } = useTranslation();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await logout();
    router.push(`/${locale}/login`);
    router.refresh();
  };

  const navItems = [
    {
      label: 'Overview',
      href: `/${locale}/instructor`,
      icon: BarChart3,
      exact: true,
    },
    {
      label: 'Course Builder',
      href: `/${locale}/instructor/course-builder`,
      icon: PlusCircle,
      exact: false,
    },
    {
      label: 'Grading Center',
      href: `/${locale}/instructor/grading`,
      icon: FileCheck2,
      exact: false,
    },
    {
      label: 'Account Settings',
      href: `/${locale}/instructor/settings`,
      icon: Settings,
      exact: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#061322] flex flex-col md:flex-row text-slate-200">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#0A2540]/90 backdrop-blur-xl border-r border-slate-800 p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-black px-1.5 py-1 border border-emerald-400/30 shrink-0">
              <img
                src="/branding/dac-logo.png"
                alt="DAC Logo"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div>
              <div className="font-extrabold text-white text-sm tracking-tight">Instructor Studio</div>
              <div className="text-[10px] text-[#16E0BD] font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Faculty Portal
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col space-y-1.5 text-xs font-semibold">
            {navItems.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`p-3 rounded-xl flex items-center gap-3 transition ${
                    isActive
                      ? 'bg-gradient-to-r from-[#00C2FF]/20 to-[#16E0BD]/10 text-white font-bold border border-[#00C2FF]/30 shadow-lg shadow-[#00C2FF]/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 ${isActive ? 'text-[#00C2FF]' : 'text-slate-500'}`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Faculty Credentials Card (Privately Masked) */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
              <UserCheck className="w-3.5 h-3.5 text-[#16E0BD]" />
              <span>{user?.name || 'Authorized Faculty'}</span>
            </div>
            <div className="text-[10px] text-slate-400 leading-tight">
              Verified Institutional Faculty Fellow • Private Tenure Profile
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="space-y-2 pt-6 border-t border-slate-800/80">
          <Link
            href={`/${locale}`}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-2 p-2 rounded-xl hover:bg-slate-800/50 transition"
          >
            <Home className="w-4 h-4 text-slate-500" /> Digital Campus Home
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full text-xs text-slate-400 hover:text-rose-400 flex items-center gap-2 p-2 rounded-xl hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out Faculty
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl">{children}</main>
    </div>
  );
}