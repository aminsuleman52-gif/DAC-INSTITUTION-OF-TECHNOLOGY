'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { SCHOOLS_CATALOG } from '@/lib/constants';
import { CheckCircle2, ArrowRight, RotateCcw, UserCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

export default function AdmissionsPage() {
  const { user, isLoggedIn, hasApplied, applyAdmission, resetApplicationStatus } = useAuth();
  const { locale } = useTranslation();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    targetSchool: SCHOOLS_CATALOG[0]?.id || 'sch-ai',
    paymentMethod: 'Telebirr (Ethiopian Birr - ETB)',
  });

  const [submitted, setSubmitted] = useState(hasApplied);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (hasApplied) {
      setSubmitted(true);
    }
  }, [hasApplied]);

  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = await applyAdmission(formData);
    if (result.success) {
      setSubmitted(true);
    } else {
      setSubmitError(result.message || 'Unable to submit application.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-white">DITRI Academic Admissions</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Apply for Professional Certifications, Cohort Programs, or Scholarship Tracks.
        </p>
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="p-8 bg-slate-900 border border-slate-800 rounded-2xl space-y-5 text-xs shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Full Legal Name</label>
              <input
                required
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="e.g. Murad Sufiyan"
                className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:border-[#00C2FF] focus:outline-none transition"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Email Address</label>
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:border-[#00C2FF] focus:outline-none transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Phone (WhatsApp Accessible)</label>
              <input
                required
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+251 91 100 0000"
                className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:border-[#00C2FF] focus:outline-none transition"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Target School of Study</label>
              <select
                value={formData.targetSchool}
                onChange={(e) => setFormData({ ...formData, targetSchool: e.target.value })}
                className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:border-[#00C2FF] focus:outline-none transition"
              >
                {SCHOOLS_CATALOG.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1.5">Payment & Financial Method</label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white focus:border-[#00C2FF] focus:outline-none transition"
            >
              <option>Telebirr (Ethiopian Birr - ETB)</option>
              <option>CBE Birr / Direct Transfer</option>
              <option>International Card / USD Checkout</option>
              <option>Scholarship / Grant Applicant</option>
            </select>
          </div>

          {submitError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl shadow-lg hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
          >
            Submit Application
          </button>
        </form>
      ) : (
        <div className="p-8 bg-slate-900 border border-emerald-500/40 rounded-2xl text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-white">Application Successfully Submitted</h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              Our admissions board has received your credential submission. A confirmation dossier has been filed in your local session.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 max-w-md mx-auto text-left text-xs space-y-2">
            <div className="flex justify-between text-slate-400">
              <span>Status:</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Under Evaluation
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Applicant:</span>
              <span className="text-white font-medium">{formData.fullName || user?.name || 'Applicant'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Program Track:</span>
              <span className="text-[#00C2FF] font-medium">
                {SCHOOLS_CATALOG.find((s) => s.id === formData.targetSchool)?.title || 'Specialized Track'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {isLoggedIn ? (
              <Link
                href={`/${locale}/student`}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center gap-2 hover:opacity-90 transition"
              >
                Go to Student Portal <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href={`/${locale}/login`}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center gap-2 hover:opacity-90 transition"
              >
                Sign In to Student Portal <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                resetApplicationStatus();
                setSubmitted(false);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Submit Another Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}