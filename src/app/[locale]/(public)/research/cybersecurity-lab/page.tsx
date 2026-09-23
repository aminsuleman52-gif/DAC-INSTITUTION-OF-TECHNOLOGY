import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { RESEARCH_CENTERS } from '@/lib/constants';

export default function CybersecurityLabPage() {
  const center = RESEARCH_CENTERS.find((c) => c.slug === 'cybersecurity-lab')!;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] border border-[#16E0BD]/30 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" /> Applied Discovery Laboratory
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">{center.name}</h1>
        <p className="text-base text-slate-300 leading-relaxed">{center.strategicObjective}</p>
        <div className="text-xs text-slate-400 font-mono">Lead: {center.leadDirector}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white">Target Research Areas</h2>
          <div className="space-y-2">
            {center.focusAreas.map((area, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-[#16E0BD]" /> {area}
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white">Active Threat Projects</h2>
          {center.activeProjects.map((p) => (
            <div key={p.id} className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/60 text-xs space-y-1">
              <span className="text-[10px] text-[#00C2FF] font-mono">{p.status}</span>
              <h3 className="font-bold text-white">{p.title}</h3>
              <p className="text-slate-400">{p.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}