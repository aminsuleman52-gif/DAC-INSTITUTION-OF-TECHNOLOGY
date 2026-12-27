'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, ArrowRight, Eye, EyeOff, CheckCircle2, AlertCircle, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { ROLE_PORTAL_PATHS, parseUserRole, UserRole } from '@/lib/authConfig';
import { useTranslation } from '@/lib/i18n';

export default function RegisterPage() {
  const router = useRouter();
  const { registerUser } = useAuth();
  const { locale } = useTranslation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live password validation checks
  const hasMinLen = password.length >= 6;
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasSpecial = /[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(password);
  const isPasswordStrong = hasMinLen && hasNumber && hasUpper && hasLower && hasSpecial;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (!hasMinLen) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (!hasNumber) {
      setErrorMessage('Password must contain at least one numeric number (0-9).');
      return;
    }

    if (!hasUpper) {
      setErrorMessage('Password must contain at least one capital letter (A-Z).');
      return;
    }

    if (!hasLower) {
      setErrorMessage('Password must contain at least one small letter (a-z).');
      return;
    }

    if (!hasSpecial) {
      setErrorMessage('Password must contain at least one special character or symbol (e.g. @, $, #, !).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify your confirm password.');
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser(name, email, password, role);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.message);
    } else {
      const targetRole = result.user?.role || role;
      setSuccessMessage(`Account created successfully! Taking you to your ${targetRole} dashboard...`);
      setTimeout(() => {
        router.push(`/${locale}${ROLE_PORTAL_PATHS[targetRole] || '/student'}`);
        router.refresh();
      }, 600);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#00C2FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#16E0BD]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-3 relative z-10">
          <div className="inline-block rounded-2xl bg-black px-4 py-2 border border-emerald-400/30 shadow-lg">
            <img
              src="/branding/dac-logo.png"
              alt="DAC Logo"
              className="h-12 w-auto object-contain mx-auto"
            />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Create Account</h1>
          <p className="text-xs text-slate-400">
            Join DITRI Digital Campus. Open to students and professionals worldwide.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2.5 text-xs text-rose-300 animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <div className="font-bold">{successMessage}</div>
              <div className="text-[11px] text-emerald-400/80 mt-0.5">Redirecting to Sign In...</div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs relative z-10">
          {/* Account Role */}
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Account Type</label>
            <select
              value={role}
              onChange={(e) => setRole(parseUserRole(e.target.value))}
              className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
            >
              <option value="student">Student / Learner</option>
              <option value="instructor">Instructor / Researcher (Restricted)</option>
              <option value="sme">Subject Matter Expert (Restricted)</option>
              <option value="school_admin">School Administrator (Restricted)</option>
              <option value="admin">Institutional Administrator (Restricted)</option>
            </select>
            {role === 'admin' && (
              <div className="mt-2 p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-[11px] text-amber-300 flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />
                <span>
                  You cannot register as Admin if you are not an authorized administrator. Please select <strong>Student / Learner</strong> or <strong>Instructor</strong>.
                </span>
              </div>
            )}
            {role === 'instructor' && (
              <div className="mt-2 p-2.5 rounded-xl bg-[#16E0BD]/10 border border-[#16E0BD]/30 text-[11px] text-[#16E0BD] flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-[#16E0BD] shrink-0" />
                <span>
                  You cannot register as Instructor if you are not an authorized faculty member. Please select <strong>Student / Learner</strong>.
                </span>
              </div>
            )}
          </div>

          {/* Full Name */}
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">One email can only be registered once.</p>
          </div>

          {/* Password with Show/Hide Toggle */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-300 font-semibold">Password</label>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${hasNumber ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-[#00C2FF]/15 border-[#00C2FF]/30 text-[#00C2FF] font-bold'}`}>
                {hasNumber ? '✓ Number (0-9) Included' : 'Number (0-9) Required'}
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Must include at least 1 number (0-9) & 6+ chars"
                className="w-full pl-10 pr-11 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Live Password Strength Checklist */}
            <div className="mt-2 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
              <div className={`flex items-center gap-1.5 font-bold ${hasNumber ? 'text-emerald-400' : 'text-amber-400'}`}>
                <CheckCircle2 className={`w-3 h-3 ${hasNumber ? 'text-emerald-400' : 'text-amber-400'}`} />
                <span>Number (0-9) Req</span>
              </div>
              <div className={`flex items-center gap-1.5 font-medium ${hasMinLen ? 'text-emerald-400' : 'text-slate-400'}`}>
                <CheckCircle2 className={`w-3 h-3 ${hasMinLen ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Min 6 characters</span>
              </div>
              <div className={`flex items-center gap-1.5 font-medium ${hasUpper ? 'text-emerald-400' : 'text-slate-400'}`}>
                <CheckCircle2 className={`w-3 h-3 ${hasUpper ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Capital letter (A-Z)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-medium ${hasLower ? 'text-emerald-400' : 'text-slate-400'}`}>
                <CheckCircle2 className={`w-3 h-3 ${hasLower ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Small letter (a-z)</span>
              </div>
              <div className={`flex items-center gap-1.5 font-medium ${hasSpecial ? 'text-emerald-400' : 'text-slate-400'}`}>
                <CheckCircle2 className={`w-3 h-3 ${hasSpecial ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Symbol / @ $ #</span>
              </div>
            </div>
          </div>

          {/* Confirm Password with Show/Hide Toggle */}
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Confirm Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full pl-10 pr-11 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 shadow-lg shadow-[#00C2FF]/25 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Account & Sign Up</span>
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 border-t border-slate-800 pt-4">
          Already have an account?{' '}
          <Link href={`/${locale}/login`} className="text-[#00C2FF] font-bold hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
