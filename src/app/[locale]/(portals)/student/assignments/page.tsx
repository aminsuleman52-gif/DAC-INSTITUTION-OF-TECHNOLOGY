import React from 'react';
import { UploadCloud, CheckCircle } from 'lucide-react';

export default function StudentAssignmentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Course Assignments & Lab Deliverables</h1>
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800 text-xs">
          <span className="font-bold text-white">Lab 3: Build a Distributed RAG Pipeline</span>
          <span className="text-amber-400 font-mono">Due in 3 Days</span>
        </div>
        <p className="text-xs text-slate-400">Submit your GitHub repository link and architecture diagram for instructor review.</p>
        <div className="p-8 border-2 border-dashed border-slate-700 rounded-xl text-center space-y-2">
          <UploadCloud className="w-8 h-8 text-[#00C2FF] mx-auto" />
          <p className="text-xs text-slate-300">Drag and drop submission PDF or archive</p>
        </div>
      </div>
    </div>
  );
}