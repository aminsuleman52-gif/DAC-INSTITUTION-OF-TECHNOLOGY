'use client';

import React from 'react';
import Link from 'next/link';
import {
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageCircle,
  Send,
  Video,
  Youtube,
  Instagram,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { INSTITUTION_INFO } from '@/lib/constants';
import { useTranslation } from '@/lib/i18n';

export function Footer() {
  const { locale, t } = useTranslation();

  const socialLinks = [
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      href: INSTITUTION_INFO.whatsappLink,
      color: 'hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/10',
    },
    {
      name: 'Telegram',
      icon: Send,
      href: INSTITUTION_INFO.telegramChannel,
      color: 'hover:text-[#00C2FF] hover:border-[#00C2FF]/40 hover:bg-[#00C2FF]/10',
    },
    {
      name: 'TikTok',
      icon: Video,
      href: INSTITUTION_INFO.tiktokChannel,
      color: 'hover:text-pink-400 hover:border-pink-500/40 hover:bg-pink-500/10',
    },
    {
      name: 'YouTube',
      icon: Youtube,
      href: INSTITUTION_INFO.youtubeChannel,
      color: 'hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10',
    },
    {
      name: 'Instagram',
      icon: Instagram,
      href: INSTITUTION_INFO.instagramChannel,
      color: 'hover:text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/10',
    },
  ];

  return (
    <footer className="border-t border-slate-800/80 bg-[#040e1a] text-slate-400">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href={`/${locale}`} className="flex items-center gap-3.5 group">
              <div className="rounded-xl bg-black px-2.5 py-1.5 border border-emerald-400/30 shadow-lg group-hover:border-emerald-400/60 transition">
                <img
                  src="/branding/dac-logo.png"
                  alt="DAC Logo"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black tracking-tight text-white group-hover:text-[#00C2FF] transition leading-tight">
                  {t('common.instituteNameShort', 'DAC INSTITUTE')}
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  {t('common.motto', 'Research • Innovation • Transformation')}
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {t('footer.description', 'DAC Institute of Technology, Research and Innovation (DITRI) delivers market-calibrated education, applied AI labs, and high-impact research across Africa.')}
            </p>

            {/* Social Media Links */}
            <div className="pt-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
                {t('footer.officialChannels', 'Official Channels & Community')}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`p-2.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 transition-all ${s.color} flex items-center gap-1.5 text-xs font-semibold`}
                      title={s.name}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{s.name}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Academic Links */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">{t('footer.academics', 'Academics')}</h4>
            <ul className="space-y-2">
              <li>
                <Link href={`/${locale}/schools`} className="hover:text-[#00C2FF] transition">
                  {t('schools.title', '10 Specialized Academic Schools')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/school-of-kids`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.kids', 'School of Kids (Ages 6–18)')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/courses`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.courses', 'Courses Marketplace')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/research`} className="hover:text-[#00C2FF] transition">
                  {t('research.title', '5 Research Centers')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/innovation-hub`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.innovation', 'Innovation Hub')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/digital-library`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.library', 'Digital Library')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Services */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">{t('footer.services', 'Services & Portals')}</h4>
            <ul className="space-y-2">
              <li>
                <Link href={`/${locale}/admissions`} className="hover:text-[#00C2FF] transition flex items-center gap-1">
                  {t('footer.onlineAdmissions', 'Online Admissions')} <ArrowRight className="w-3 h-3 text-[#00C2FF]" />
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/verify`} className="hover:text-[#00C2FF] transition flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#16E0BD]" /> {t('common.verifyCert', 'Verify Certificate')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/corporate`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.corporate', 'Corporate Training')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/portals`} className="hover:text-[#00C2FF] transition font-semibold text-[#00C2FF]">
                  All Role Portals Hub
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/student`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.studentPortal', 'Student Portal')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/parent`} className="hover:text-[#00C2FF] transition">
                  Parent &amp; Guardian Portal
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/instructor`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.instructorPortal', 'Instructor Portal')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/sme`} className="hover:text-[#00C2FF] transition">
                  SME Dashboard
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/school-admin`} className="hover:text-[#00C2FF] transition">
                  School Admin Dashboard
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/admin`} className="hover:text-[#00C2FF] transition">
                  {t('navbar.adminPortal', 'Administration')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details Card */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">{t('footer.campusContact', 'Campus Contact')}</h4>
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#16E0BD] shrink-0 mt-0.5" />
                <span>{INSTITUTION_INFO.location}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#00C2FF] shrink-0" />
                <a href={`tel:${INSTITUTION_INFO.phone}`} className="hover:text-[#00C2FF] font-semibold transition">
                  {INSTITUTION_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E5A93C] shrink-0" />
                <a href={`mailto:${INSTITUTION_INFO.supportEmail}`} className="hover:text-[#00C2FF] truncate transition">
                  {INSTITUTION_INFO.supportEmail}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sub-Footer */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {t('common.instituteName', INSTITUTION_INFO.name)}. {t('footer.rights', 'All rights reserved.')}</p>
          <div className="flex items-center gap-6">
            <Link href={`/${locale}/privacy-policy`} className="hover:text-[#00C2FF] transition">
              {t('common.privacy', 'Privacy Policy')}
            </Link>
            <Link href={`/${locale}/terms-of-service`} className="hover:text-[#00C2FF] transition">
              {t('common.terms', 'Terms of Service')}
            </Link>
            <Link href={`/${locale}/contact`} className="hover:text-[#00C2FF] transition">
              {t('common.contact', 'Contact Us')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
