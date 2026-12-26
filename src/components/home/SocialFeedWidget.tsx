'use client';

import React from 'react';
import { Youtube, Video, ExternalLink, MessageCircle, Send, Instagram } from 'lucide-react';
import { INSTITUTION_INFO } from '@/lib/constants';
import { useTranslation } from '@/lib/i18n';

export const SocialFeedWidget: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="p-7 bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 rounded-3xl flex flex-col lg:flex-row justify-between items-center gap-6 shadow-2xl">
        <div className="text-center lg:text-left space-y-1">
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#00C2FF]">
            {t('social.badge', 'Stay Connected Across Africa')}
          </span>
          <h3 className="text-xl font-bold text-white">
            {t('social.title', 'Official Community & Media Channels')}
          </h3>
          <p className="text-xs text-slate-400">
            {t('social.desc', 'Join thousands of African developers and tech leaders on our official communication networks.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={INSTITUTION_INFO.whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-emerald-600/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Group <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <a
            href={INSTITUTION_INFO.telegramChannel}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-[#00C2FF] hover:bg-[#00C2FF] hover:text-[#0A2540] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <Send className="w-4 h-4" /> Telegram Community <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <a
            href={INSTITUTION_INFO.tiktokChannel}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-pink-600/10 border border-pink-500/30 text-pink-400 hover:bg-pink-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <Video className="w-4 h-4" /> TikTok <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <a
            href={INSTITUTION_INFO.youtubeChannel}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-red-600/10 border border-red-500/30 text-red-400 hover:bg-red-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <Youtube className="w-4 h-4" /> YouTube <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          <a
            href={INSTITUTION_INFO.instagramChannel}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 bg-amber-600/10 border border-amber-500/30 text-amber-400 hover:bg-amber-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <Instagram className="w-4 h-4" /> Instagram <ExternalLink className="w-3 h-3 opacity-60" />
          </a>
        </div>
      </div>
    </section>
  );
};