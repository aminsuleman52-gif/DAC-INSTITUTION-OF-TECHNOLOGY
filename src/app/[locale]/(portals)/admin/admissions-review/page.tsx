import React from 'react';

export default function AdmissionsReviewPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Admissions Pipeline & Document Auditing</h1>
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
        <div className="p-4 bg-slate-800/50 rounded-xl flex justify-between items-center">
          <div>
            <div className="font-bold text-white">Applicant #9021 • School of AI (GenAI Track)</div>
            <div className="text-slate-400 text-[11px] mt-0.5">National ID & Prerequisites Verified</div>
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-lg">Approve</button>
            <button className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-lg">Review Docs</button>
          </div>
        </div>
      </div>
    </div>
  );
}