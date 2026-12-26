'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Lock, Mail, KeyRound } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { validatePasswordStrength } from '@/lib/authConfig';

export default function ForgotPasswordPage() {
  const { locale } = useTranslation();
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [infoMessage, setInfoMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const qEmail = params.get('email');
    const qToken = params.get('token');
    if (qEmail) setEmail(qEmail);
    if (qToken) {
      setResetToken(qToken);
      setStep('reset');
    }
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request', email: email.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setError(data?.message || 'Unable to process password reset request.');
      } else {
        setInfoMessage(
          data.message ||
            'If an active account matches that email, a single-use password reset code has been issued.'
        );
        setStep('reset');
      }
    } catch {
      setError('Network error while requesting password reset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!resetToken.trim()) {
      setError('Please enter your single-use password reset token.');
      return;
    }
    const strengthErr = validatePasswordStrength(newPassword, 'New password');
    if (strengthErr) {
      setError(strengthErr);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset',
          email: email.trim().toLowerCase(),
          token: resetToken.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setError(data?.message || 'Invalid or expired password reset token.');
      } else {
        setStep('done');
      }
    } catch {
      setError('Network error while updating password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5 text-xs shadow-2xl">
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-white">Password Recovery</h1>
          <p className="text-slate-400">
            Request a single-use reset token sent to your institutional email.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@dacinstitute.edu.et"
                className="w-full pl-10 pr-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold rounded-xl cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Sending...' : 'Request Password Reset'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {infoMessage && (
              <div className="p-3 rounded-xl bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-[#00C2FF]">
                {infoMessage}
              </div>
            )}
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                required
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste single-use reset token"
                className="w-full pl-10 pr-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono"
              />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                required
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New strong password (6+ chars, A-Z, a-z, 0-9, @$#)"
                className="w-full pl-10 pr-3 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold rounded-xl cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-2 text-center">
            <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-400" />
            <div className="font-bold">Password Reset Successfully!</div>
            <p className="text-slate-300">You can now sign in with your new password.</p>
          </div>
        )}

        <div className="text-center pt-2">
          <Link href={`/${locale}/login`} className="text-[#00C2FF] hover:underline font-semibold">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
