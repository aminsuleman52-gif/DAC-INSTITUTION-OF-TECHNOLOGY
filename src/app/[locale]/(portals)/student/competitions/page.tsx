'use client';

import React from 'react';
import { Trophy, Calendar, Users, Award, ExternalLink, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function CompetitionsPage() {
  const { user } = useAuth();

  const competitions = [
    {
      id: 'comp-1',
      title: 'East Africa Multi-Agent AI Hackathon 2026',
      organizer: 'DAC AI Research Center & Regional Partners',
      prizePool: '250,000 ETB + Seed Incubation',
      deadline: 'October 15, 2026',
      status: 'Active Registration',
      teamSize: '1 - 4 Members',
      description: 'Build autonomous AI agents for vernacular language customer service and agricultural pest detection.',
    },
    {
      id: 'comp-2',
      title: 'National Cybersecurity CTF (Capture The Flag)',
      organizer: 'DAC Cybersecurity Defense Lab',
      prizePool: '150,000 ETB + Security Certification Voucher',
      deadline: 'November 02, 2026',
      status: 'Upcoming',
      teamSize: 'Individual',
      description: 'Test your reverse engineering, binary exploitation, and web application security skills against simulated enterprise targets.',
    },
    {
      id: 'comp-3',
      title: 'FinTech Paperless Smart City Challenge',
      organizer: 'DAC Digital Government Center',
      prizePool: '100,000 ETB + Municipal Pilot Grant',
      deadline: 'December 10, 2026',
      status: 'Upcoming',
      teamSize: '2 - 5 Members',
      description: 'Architecting decentralized identity and instant payment microservices for public utility billings.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <Trophy className="w-8 h-8 text-[#E5A93C]" />
          <span>Student Hackathons & Competitions</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Compete in applied engineering sprints, win cash grants, and pitch directly to venture incubators.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {competitions.map((comp) => (
          <div
            key={comp.id}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-[#00C2FF]/60 transition-all flex flex-col md:flex-row justify-between md:items-center gap-6 shadow-xl"
          >
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                  {comp.status}
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Deadline: {comp.deadline}
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-500" /> {comp.teamSize}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white leading-snug">{comp.title}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{comp.description}</p>
              <div className="text-[11px] text-slate-500 font-mono">Organized by: {comp.organizer}</div>
            </div>

            <div className="flex flex-col md:items-end justify-between gap-4 border-t md:border-0 border-slate-800 pt-4 md:pt-0">
              <div className="md:text-right">
                <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Grand Prize Pool</span>
                <span className="text-lg font-black text-[#E5A93C] flex items-center md:justify-end gap-1.5">
                  <Award className="w-5 h-5" /> {comp.prizePool}
                </span>
              </div>

              <button
                type="button"
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center justify-center gap-2 hover:scale-105 active:scale-95 shadow-lg shadow-[#00C2FF]/20 transition"
              >
                Register Team <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
