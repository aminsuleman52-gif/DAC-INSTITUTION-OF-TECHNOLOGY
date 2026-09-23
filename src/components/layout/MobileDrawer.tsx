'use client';

import React from 'react';
import Link from 'next/link';
import { X, Globe, User, ArrowRight, LogOut, Home, ShieldCheck, Sun } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';
import { MAIN_NAV_ITEMS, NAV_ACTIONS } from '@/lib/navigation';
import { ThemeToggle } from './ThemeToggle';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocale: string;
  onSelectLocale: (locale: 'EN' | 'OM' | 'AM') => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose, currentLocale, onSelectLocale }) => {
  const { t } = useTranslation();
  const { user, isLoggedIn, hasApplied, logout } = useAuth();
  if (!isOpen) return null;

  const loc = currentLocale.toLowerCase();
  const showApplyButton = !isLoggedIn && !hasApplied;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-slate-900 border-l border-slate-800 p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-[#00C2FF] via-[#16E0BD] to-[#E5A93C] rounded-full blur-xs opacity-60" />
                <img
                  src="/branding/dac-logo.png"
                  alt="DAC Logo"
                  className="relative h-8 w-8 object-contain rounded-full shadow-md shadow-[#00C2FF]/30"
                />
              </div>
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] bg-clip-text text-transparent">
                DAC Portal
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <nav className="flex flex-col space-y-3">
            {MAIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={`/${loc}${item.href}`}
                onClick={onClose}
                className="text-slate-300 hover:text-[#00C2FF] font-medium py-2 px-3 rounded-lg hover:bg-slate-800/60 transition"
              >
                {t(item.translationKey, item.defaultLabel)}
              </Link>
            ))}
          </nav>

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#00C2FF]" /> Language
              </span>
              <div className="flex gap-1.5">
                {(['EN', 'OM', 'AM'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      onSelectLocale(lang);
                      onClose();
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                      currentLocale.toUpperCase() === lang ? 'bg-[#00C2FF] text-[#0A2540]' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 space-y-3 mt-6">
          {isLoggedIn && user ? (
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#00C2FF]">{user.name}</div>
                <div className="text-[11px] text-slate-400">{user.email}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="p-1.5 text-slate-400 hover:text-rose-400 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
            {user.role === 'admin' ? (
              <Link
                href={`/${loc}/admin`}
                onClick={onClose}
                className="w-full py-2.5 rounded-lg bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center gap-1.5 text-xs font-bold hover:bg-amber-400/25 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Open Admin Console
              </Link>
            ) : user.role === 'instructor' ? (
              <Link
                href={`/${loc}/instructor`}
                onClick={onClose}
                className="w-full py-2.5 rounded-lg bg-[#00C2FF]/15 border border-[#00C2FF]/40 text-[#00C2FF] flex items-center justify-center gap-1.5 text-xs font-semibold hover:bg-[#00C2FF]/25 transition"
              >
                <Home className="w-3.5 h-3.5" /> Open Instructor Studio
              </Link>
            ) : (
              <Link
                href={`/${loc}/student`}
                onClick={onClose}
                className="w-full py-2.5 rounded-lg bg-[#00C2FF]/15 border border-[#00C2FF]/40 text-[#00C2FF] flex items-center justify-center gap-1.5 text-xs font-semibold hover:bg-[#00C2FF]/25 transition"
              >
                <Home className="w-3.5 h-3.5" /> Open Student Dashboard
              </Link>
            )}
          </div>
        ) : (
          <Link
            href={`/${loc}${NAV_ACTIONS.login.href}`}
            onClick={onClose}
            className="w-full py-3 rounded-xl border border-slate-700 hover:border-[#00C2FF] text-white flex items-center justify-center gap-2 text-xs font-semibold transition"
          >
            <User className="w-4 h-4 text-[#00C2FF]" /> {t(NAV_ACTIONS.login.translationKey, NAV_ACTIONS.login.defaultLabel)}
          </Link>
        )}

        {showApplyButton && (
          <Link
            href={`/${loc}${NAV_ACTIONS.applyNow.href}`}
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center justify-center gap-2 text-xs shadow-lg transition"
          >
            {t(NAV_ACTIONS.applyNow.translationKey, NAV_ACTIONS.applyNow.defaultLabel)} <ArrowRight className="w-4 h-4" />
          </Link>
        )}
        </div>
      </div>
    </div>
  );
};