import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
      <h1 className="text-5xl font-extrabold text-[#00C2FF]">404</h1>
      <h2 className="text-lg font-bold text-white">Resource Not Found</h2>
      <p className="text-xs text-slate-400">The requested page or laboratory does not exist on DITRI Digital Campus.</p>
      <Link href="/" className="px-6 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700">
        Return to Homepage
      </Link>
    </div>
  );
}