import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, BookOpen } from 'lucide-react';

export default function DocumentReaderPage({ params }: { params: { docId: string } }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 space-y-8">
      <Link href="/digital-library" className="inline-flex items-center gap-2 text-xs font-semibold text-[#00C2FF] hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Digital Library
      </Link>

      <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-mono text-[#16E0BD]">Document ID: #{params.docId}</span>
            <h1 className="text-2xl font-bold text-white mt-1">DITRI Applied Engineering Publication</h1>
            <p className="text-xs text-slate-400 mt-1">Author: DAC Research Center • Published: 2026</p>
          </div>
          <button className="px-4 py-2 bg-[#00C2FF] text-[#0A2540] font-bold text-xs rounded-lg flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
        </div>

        <div className="aspect-[4/3] bg-slate-950 border border-slate-800 rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-600" />
          <h2 className="text-sm font-bold text-white">Integrated PDF Document Reader Sandbox</h2>
          <p className="text-xs text-slate-400 max-w-md">
            The full institutional document is loaded securely from Cloudflare R2 storage.
          </p>
        </div>
      </div>
    </div>
  );
}