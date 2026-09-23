'use client';

import React, { useState } from 'react';
import { WalletCards, Copy, Check, Users, DollarSign, Award, Share2 } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function AffiliateProgramPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const referralCode = 'MURAD-DAC2026';
  const referralLink = `https://dacinstitute.edu.et/admissions?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <WalletCards className="w-8 h-8 text-[#16E0BD]" />
          <span>Student Ambassador & Affiliate Program</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Invite prospective tech talent to DAC Institute. Earn up to 10% commission on every enrolled student.
        </p>
      </div>

      {/* Ambassador Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Referrals</span>
            <Users className="w-5 h-5 text-[#00C2FF]" />
          </div>
          <div className="text-3xl font-black text-white">14</div>
          <div className="text-[11px] text-emerald-400">8 successfully matriculated</div>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Earnings</span>
            <DollarSign className="w-5 h-5 text-[#16E0BD]" />
          </div>
          <div className="text-3xl font-black text-white">28,800 ETB</div>
          <div className="text-[11px] text-slate-400">Paid directly via Telebirr</div>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Ambassador Tier</span>
            <Award className="w-5 h-5 text-[#E5A93C]" />
          </div>
          <div className="text-3xl font-black text-[#E5A93C]">Silver Fellow</div>
          <div className="text-[11px] text-slate-400">2 more for Gold Tier (12% commission)</div>
        </div>
      </div>

      {/* Referral Link Generator */}
      <div className="p-8 bg-gradient-to-tr from-[#0A2540] to-slate-900 border border-slate-800 rounded-2xl space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Share2 className="w-5 h-5 text-[#00C2FF]" />
          Your Unique Referral Link
        </h2>
        <p className="text-xs text-slate-300">
          Share this link with your network on Telegram, WhatsApp, or LinkedIn. Anyone who registers will be linked to your account.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="flex-1 p-3.5 bg-slate-900/90 border border-slate-700 rounded-xl text-xs font-mono text-[#00C2FF] truncate">
            {referralLink}
          </div>
          <button
            type="button"
            onClick={copyToClipboard}
            className="px-6 py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-900" /> Copied to Clipboard!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Referral Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
