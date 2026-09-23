'use client';

import React, { useState } from 'react';
import { Rocket, CheckCircle2 } from 'lucide-react';

export default function SubmitPitchPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Submit Venture Pitch</h1>
        <p className="text-xs text-slate-400 mt-1">Apply for DITRI Innovation Hub Incubation & Prototype Lab Support.</p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="p-8 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
          <div>
            <label className="text-slate-300 font-semibold">Startup / Venture Name</label>
            <input required type="text" className="w-full mt-1.5 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white" />
          </div>
          <div>
            <label className="text-slate-300 font-semibold">Lead Founder Name & Contact Email</label>
            <input required type="email" className="w-full mt-1.5 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white" />
          </div>
          <div>
            <label className="text-slate-300 font-semibold">Sector Focus</label>
            <select className="w-full mt-1.5 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white">
              <option>Artificial Intelligence & Data</option>
              <option>AgriTech & Drone Solutions</option>
              <option>FinTech & Digital Commerce</option>
              <option>HealthTech & Diagnostics</option>
            </select>
          </div>
          <div>
            <label className="text-slate-300 font-semibold">Problem Statement & Proposed Solution</label>
            <textarea required rows={4} className="w-full mt-1.5 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white" />
          </div>
          <button type="submit" className="w-full py-3 bg-[#00C2FF] text-[#0A2540] font-bold text-xs rounded-xl">
            Submit Application
          </button>
        </form>
      ) : (
        <div className="p-8 bg-slate-900 border border-emerald-500/40 rounded-2xl text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">Pitch Received</h3>
          <p className="text-xs text-slate-400">Our innovation committee will review your prototype specifications and contact you via email.</p>
        </div>
      )}
    </div>
  );
}
