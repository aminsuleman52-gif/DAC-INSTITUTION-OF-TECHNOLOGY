import React from 'react';
import { Send, PhoneCall, Youtube, Video } from 'lucide-react';
import { INSTITUTION_INFO } from '@/lib/constants';

export const SocialIntegrationPills: React.FC = () => {
  return (
    <div className="flex items-center gap-2 py-1">
      <a
        href={INSTITUTION_INFO.telegramChannel}
        target="_blank"
        rel="noreferrer"
        className="p-1.5 bg-[#0088cc]/20 text-[#0088cc] hover:bg-[#0088cc]/40 rounded-lg transition"
        title="Telegram Bot Community"
      >
        <Send className="w-3.5 h-3.5" />
      </a>
      <a
        href={`https://wa.me/${INSTITUTION_INFO.admissionsWhatsApp}`}
        target="_blank"
        rel="noreferrer"
        className="p-1.5 bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366]/40 rounded-lg transition"
        title="WhatsApp Admissions Support"
      >
        <PhoneCall className="w-3.5 h-3.5" />
      </a>
      <a
        href={INSTITUTION_INFO.youtubeChannel}
        target="_blank"
        rel="noreferrer"
        className="p-1.5 bg-red-600/20 text-red-400 hover:bg-red-600/40 rounded-lg transition"
        title="YouTube Lectures"
      >
        <Youtube className="w-3.5 h-3.5" />
      </a>
      <a
        href={INSTITUTION_INFO.tiktokChannel}
        target="_blank"
        rel="noreferrer"
        className="p-1.5 bg-pink-600/20 text-pink-400 hover:bg-pink-600/40 rounded-lg transition"
        title="TikTok Shorts"
      >
        <Video className="w-3.5 h-3.5" />
      </a>
    </div>
  );
};