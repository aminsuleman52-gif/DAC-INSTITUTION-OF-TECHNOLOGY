import React from 'react';
import { ShieldCheck, Award } from 'lucide-react';
import { INSTITUTION_INFO } from '@/lib/constants';

interface CertificateCardProps {
  learnerName: string;
  courseTitle: string;
  issueDate: string;
  certificateId: string;
}

export const CertificateCard: React.FC<CertificateCardProps> = ({
  learnerName,
  courseTitle,
  issueDate,
  certificateId,
}) => {
  return (
    <div className="p-8 bg-gradient-to-b from-[#0A2540] to-slate-900 border border-[#00C2FF]/30 rounded-2xl shadow-2xl relative overflow-hidden space-y-6">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-black px-2 py-1 border border-emerald-400/30">
            <img
              src="/branding/dac-logo.png"
              alt="DAC Logo"
              className="h-8 w-auto object-contain"
            />
          </div>
          <div>
            <div className="font-extrabold text-sm text-white">{INSTITUTION_INFO.shortName}</div>
            <div className="text-[10px] text-slate-400 font-mono">Digital Campus Verified</div>
          </div>
        </div>
        <Award className="w-8 h-8 text-[#E5A93C]" />
      </div>

      <div className="text-center space-y-2 py-4 border-y border-slate-800">
        <span className="text-[11px] uppercase tracking-widest text-[#16E0BD] font-semibold">Certificate of Completion</span>
        <h3 className="text-xl font-bold text-white">{learnerName}</h3>
        <p className="text-xs text-slate-400">has successfully mastered the competencies of</p>
        <div className="text-sm font-bold text-[#00C2FF]">{courseTitle}</div>
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Issued: {issueDate}</span>
        <span className="flex items-center gap-1 text-[#16E0BD]">
          <ShieldCheck className="w-3.5 h-3.5" /> ID: {certificateId}
        </span>
      </div>
    </div>
  );
};