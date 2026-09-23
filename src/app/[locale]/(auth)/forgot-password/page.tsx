import React from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 text-xs">
        <h1 className="text-lg font-bold text-white">Password Recovery</h1>
        <p className="text-slate-400">Enter your institutional email to receive recovery instructions.</p>
        <input type="email" placeholder="name@dacinstitute.edu.et" className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white" />
        <button className="w-full py-3 bg-[#00C2FF] text-[#0A2540] font-bold rounded-xl">Send Reset Link</button>
        <div className="text-center mt-2">
          <Link href="/login" className="text-[#00C2FF] hover:underline">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}