'use client';

import React, { useState } from 'react';
import { ShieldCheck, Search, Award, CheckCircle2, XCircle, Calendar, User, FileText, Check } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface VerifiedCertificate {
  id: string;
  learner: string;
  course: string;
  issueDate: string;
  grade?: string;
  issuer: string;
  status: 'valid' | 'revoked';
}

const SEED_CERTIFICATES: Record<string, VerifiedCertificate> = {
  'DAC-2026-AI-884': {
    id: 'DAC-2026-AI-884',
    learner: 'Murad Sufiyan Muhammed',
    course: 'Generative AI & LLM Systems Professional',
    issueDate: 'August 15, 2026',
    grade: 'Distinction (4.0 / 4.0)',
    issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
    status: 'valid',
  },
  'DAC-2026-CYBER-502': {
    id: 'DAC-2026-CYBER-502',
    learner: 'Murad Sufiyan Muhammed',
    course: 'Certified Ethical Hacker & SOC Operations Specialist',
    issueDate: 'June 20, 2026',
    grade: 'Distinction (Honor Roll)',
    issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
    status: 'valid',
  },
  'DITRI-CERT-2026-9842': {
    id: 'DITRI-CERT-2026-9842',
    learner: 'Dr. Mohammedamin Abadiga',
    course: 'Advanced Autonomous Systems & Research Fellowship',
    issueDate: 'January 10, 2026',
    grade: 'Fellowship Laureate',
    issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
    status: 'valid',
  },
};

export default function VerifyCertificatePage() {
  const [certId, setCertId] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState<VerifiedCertificate | null>(null);

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanId = certId.trim().toUpperCase();
    if (!cleanId) return;

    setHasSearched(true);

    // 1. Check seed certificates
    if (SEED_CERTIFICATES[cleanId]) {
      setResult(SEED_CERTIFICATES[cleanId]);
      return;
    }

    // 2. Check localStorage certificates
    try {
      const stored = localStorage.getItem('dac_issued_certificates');
      if (stored) {
        const list: VerifiedCertificate[] = JSON.parse(stored);
        const match = list.find((c) => c.id.toUpperCase() === cleanId);
        if (match) {
          setResult(match);
          return;
        }
      }
    } catch (err) {
      console.error('Failed to read certificates from localStorage', err);
    }

    setResult(null);
  };

  const handleQuickFill = (id: string) => {
    setCertId(id);
    setHasSearched(true);
    setResult(SEED_CERTIFICATES[id] || null);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex p-3 rounded-2xl bg-[#16E0BD]/10 text-[#16E0BD] shadow-lg shadow-[#16E0BD]/10">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Institutional Certificate Verification
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          Authenticate official DITRI micro-credentials, executive diplomas, and research fellowship certificates.
        </p>
      </div>

      {/* Verification Input Box */}
      <Card className="p-6 sm:p-8 space-y-5 bg-slate-900/90 border border-slate-800 shadow-2xl">
        <form onSubmit={handleVerify} className="space-y-4">
          <label className="block text-xs font-semibold text-slate-300">
            Credential Reference ID / Serial Number
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={certId}
              onChange={(e) => setCertId(e.target.value)}
              placeholder="e.g. DAC-2026-AI-884"
              className="flex-1 px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-xs sm:text-sm uppercase tracking-wider focus:border-[#00C2FF] focus:outline-none transition"
            />
            <Button type="submit" className="py-3 px-6 text-xs font-bold shrink-0">
              <Search className="w-4 h-4 mr-2" />
              Verify Credential
            </Button>
          </div>
        </form>

        {/* Quick Sample IDs */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
          <span>Try test credentials:</span>
          {Object.keys(SEED_CERTIFICATES).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => handleQuickFill(id)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-[#00C2FF]/20 text-[#00C2FF] border border-slate-700 hover:border-[#00C2FF]/50 transition"
            >
              {id}
            </button>
          ))}
        </div>
      </Card>

      {/* Verification Result */}
      {hasSearched && (
        result ? (
          <div className="p-7 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/50 shadow-2xl space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>OFFICIAL & ACCREDITED CREDENTIAL</span>
              </div>
              <span className="text-[11px] px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 font-mono border border-emerald-500/30 self-start sm:self-auto">
                Status: Verified Valid
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 block">Learner / Recipient:</span>
                <span className="text-base font-bold text-white flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#00C2FF]" /> {result.learner}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 block">Course / Program:</span>
                <span className="text-sm font-semibold text-[#00C2FF] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#16E0BD]" /> {result.course}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 block">Date of Conferral:</span>
                <span className="text-slate-200 font-medium flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" /> {result.issueDate}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 block">Academic Standing:</span>
                <span className="text-emerald-300 font-medium">
                  {result.grade || 'Certified Graduate'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-slate-400">
              <span>Conferred by: <strong className="text-slate-300">{result.issuer}</strong></span>
              <span className="font-mono text-slate-500">Serial: {result.id}</span>
            </div>
          </div>
        ) : (
          <div className="p-7 rounded-2xl bg-slate-900 border border-rose-500/40 text-center space-y-3 shadow-xl">
            <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
            <h3 className="text-base font-bold text-white">Certificate Not Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No active institutional record was found matching serial &quot;{certId}&quot;. Please verify the serial format or contact the DAC Institute registrar.
            </p>
          </div>
        )
      )}
    </div>
  );
}
