'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Home,
  Globe,
  ShoppingBag,
  PlayCircle,
  WalletCards,
  CreditCard,
  FileText,
  Settings,
  LogOut,
  User,
  ChevronDown,
  ShieldCheck,
  BookOpen,
  Award,
  Building2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

export const ProfileDropdown: React.FC = () => {
  const { user, isLoggedIn, logout } = useAuth();
  const { locale } = useTranslation();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isLoggedIn || !user) {
    return (
      <Link
        href={`/${locale}/login`}
        aria-label="Portal login"
        className="rounded-xl border border-slate-700 p-2.5 text-slate-300 hover:border-[#00C2FF] hover:text-[#00C2FF] hover:bg-slate-800/60 transition-all flex items-center gap-1.5"
      >
        <User className="h-4 w-4" />
        <span className="text-xs font-semibold hidden md:inline">Sign In</span>
      </Link>
    );
  }

  const adminMenuItems = [
    { label: 'Admin Overview & Analytics', icon: ShieldCheck, href: `/${locale}/admin` },
    { label: 'All Users & Staff Roles', icon: User, href: `/${locale}/admin?tab=users` },
    { label: 'Academic Schools', icon: Building2, href: `/${locale}/admin?tab=schools` },
    { label: 'SME Quality Audits', icon: UserCheck, href: `/${locale}/admin?tab=sme` },
    { label: 'Courses & Enrollments', icon: BookOpen, href: `/${locale}/admin?tab=courses` },
    { label: 'Payments & Receipts', icon: CreditCard, href: `/${locale}/admin?tab=transactions` },
    { label: 'Certifications Ledger', icon: Award, href: `/${locale}/admin?tab=certificates` },
    { label: 'Admin Security', icon: Settings, href: `/${locale}/admin?tab=settings` },
  ];

  const studentMenuItems = [
    { label: 'Dashboard', icon: Home, href: `/${locale}/student` },
    { label: 'My Courses', icon: Globe, href: `/${locale}/student/courses` },
    { label: 'Exams & Assignments', icon: FileText, href: `/${locale}/student/assessments` },
    { label: 'Cart', icon: ShoppingBag, href: `/${locale}/cart` },
    { label: 'My Playlist', icon: PlayCircle, href: `/${locale}/student/playlist` },
    { label: 'Affiliate Program', icon: WalletCards, href: `/${locale}/student/affiliate` },
    { label: 'Transactions & Receipts', icon: CreditCard, href: `/${locale}/student/billing` },
    { label: 'Certificates', icon: Award, href: `/${locale}/student/certificates` },
    { label: 'Competition', icon: Globe, href: `/${locale}/student/competitions` },
    { label: 'Settings', icon: Settings, href: `/${locale}/student/settings` },
  ];

  const instructorMenuItems = [
    { label: 'Instructor Studio', icon: Home, href: `/${locale}/instructor` },
    { label: 'Courses & Content', icon: BookOpen, href: `/${locale}/instructor?section=courses` },
    { label: 'Exams & Assignments', icon: FileText, href: `/${locale}/instructor?section=assessments` },
    { label: 'Submissions & Grading', icon: Globe, href: `/${locale}/instructor?section=submissions` },
    { label: 'Settings', icon: Settings, href: `/${locale}/instructor/settings` },
  ];

  const smeMenuItems = [
    { label: 'Curriculum Reviews', icon: UserCheck, href: `/${locale}/sme` },
    { label: 'Course Audits', icon: BookOpen, href: `/${locale}/sme?tab=courses` },
    { label: 'Assessment QA', icon: FileText, href: `/${locale}/sme?tab=assessments` },
    { label: 'Settings', icon: Settings, href: `/${locale}/sme/settings` },
  ];

  const schoolAdminMenuItems = [
    { label: 'School Overview', icon: Building2, href: `/${locale}/school-admin` },
    { label: 'Admissions Pipeline', icon: FileText, href: `/${locale}/school-admin?tab=admissions` },
    { label: 'Guardian Consents', icon: ShieldCheck, href: `/${locale}/school-admin?tab=consents` },
    { label: 'School Programs', icon: BookOpen, href: `/${locale}/school-admin?tab=programs` },
    { label: 'Settings', icon: Settings, href: `/${locale}/school-admin/settings` },
  ];

  const menuItems =
    user.role === 'admin'
      ? adminMenuItems
      : user.role === 'instructor'
      ? instructorMenuItems
      : user.role === 'sme'
      ? smeMenuItems
      : user.role === 'school_admin'
      ? schoolAdminMenuItems
      : studentMenuItems;

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    router.push(`/${locale}`);
    router.refresh();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2.5 py-1 px-2.5 rounded-xl border transition-all duration-200 ${
          user.role === 'admin'
            ? 'border-[#00C2FF]/60 bg-[#0A2540] hover:border-[#00C2FF]'
            : 'border-slate-700/80 bg-slate-800/80 hover:border-[#00C2FF]/70 hover:bg-slate-800'
        }`}
      >
        <div className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shadow-md ${
          user.role === 'admin'
            ? 'bg-gradient-to-tr from-amber-400 to-[#00C2FF] text-[#0A2540] ring-2 ring-[#00C2FF]/40'
            : 'bg-gradient-to-tr from-[#00C2FF] to-[#16E0BD] text-[#0A2540] shadow-[#00C2FF]/20'
        }`}>
          {(user.name || 'User').split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'U'}
        </div>
        <div className="hidden md:flex flex-col text-left">
          <span className="text-xs font-bold text-white leading-tight">{user.name}</span>
          <span className="text-[10px] text-[#00C2FF] font-semibold leading-tight capitalize">
            {user.role === 'admin'
              ? 'Administrator'
              : user.role === 'school_admin'
              ? 'School Admin'
              : user.role === 'sme'
              ? 'SME'
              : user.role}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#00C2FF]' : ''}`} />
      </button>

      {/* Profile Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#08192c] border border-slate-700/80 shadow-2xl py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header Info */}
          <div className="px-5 pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[14px] font-bold text-white tracking-wide truncate">
                {user.name}
              </div>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                user.role === 'admin'
                  ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                  : 'bg-[#00C2FF]/15 text-[#00C2FF] border border-[#00C2FF]/30'
              }`}>
                {user.role}
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5 truncate">
              {user.email}
            </div>
            {user.phone && (
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                {user.phone}
              </div>
            )}
          </div>

          <div className="border-t border-slate-700/60 my-1" />

          {/* Menu Items */}
          <div className="py-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center gap-3.5 px-5 py-2 text-[13px] text-slate-200 hover:text-white hover:bg-slate-800/80 transition-colors"
                >
                  <Icon className="w-4 h-4 text-slate-400 group-hover:text-[#00C2FF] transition-colors flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Logout Item */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full group flex items-center gap-3.5 px-5 py-2 text-[13.5px] text-slate-200 hover:text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
            >
              <LogOut className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition-colors flex-shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
