import React from 'react';
import { Building2, ShieldCheck, Cpu } from 'lucide-react';

export default function CorporateTrainingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">Enterprise & Government Solutions</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Corporate Technology Upskilling</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Tailored cohort programs for Telecommunications, Banking institutions, NGOs, and Government ministries. Equipping staff with certified cybersecurity and AI proficiencies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <ShieldCheck className="w-8 h-8 text-[#16E0BD]" />
          <h3 className="text-base font-bold text-white">Enterprise Cybersecurity Audits</h3>
          <p className="text-xs text-slate-400">Penetration testing drills, SOC workforce upskilling, and cloud governance frameworks.</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <Cpu className="w-8 h-8 text-[#00C2FF]" />
          <h3 className="text-base font-bold text-white">Enterprise AI Adoption</h3>
          <p className="text-xs text-slate-400">Custom LLM deployment, private document indexing, and generative productivity training.</p>
        </div>
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <Building2 className="w-8 h-8 text-[#E5A93C]" />
          <h3 className="text-base font-bold text-white">Digital Government Consulting</h3>
          <p className="text-xs text-slate-400">Process automation, interoperable civil identity architectures, and smart municipal services.</p>
        </div>
      </div>
    </div>
  );
}