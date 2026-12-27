'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, UserPlus, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { ROLE_PORTAL_PATHS, parseUserRole, UserRole } from '@/lib/authConfig';
import { useTranslation } from '@/lib/i18n';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginUser } = useAuth();
  const { locale, t } = useTranslation();

  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [isNotRegistered, setIsNotRegistered] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if redirected right after sign-up or from a protected page
  const authPromptReason = searchParams?.get('reason');
  const nextRedirect = searchParams?.get('next');

  useEffect(() => {
    const registeredEmail = searchParams?.get('registered');
    if (registeredEmail) {
      setEmail(registeredEmail);
      setSuccessMessage('Account created successfully! Please enter your password to sign in.');
    }
    const roleParam = searchParams?.get('role');
    if (roleParam) {
      setRole(parseUserRole(roleParam));
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsNotRegistered(false);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginUser(email, password, role);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.message);
      if (result.message.includes('sign up first') || result.message.includes('No account found')) {
        setIsNotRegistered(true);
      }
    } else {
      // Navigate to destination portal (or compatible requested next path) based on user role
      const nextParam = searchParams?.get('next');
      const userRole = result.user?.role || role;
      const targetPortal = ROLE_PORTAL_PATHS[userRole] || '/student';
      const incompatiblePrefixes = Object.entries(ROLE_PORTAL_PATHS)
        .filter(([r]) => r !== userRole)
        .map(([, path]) => `/${locale}${path}`);
      const isCompatibleNext =
        Boolean(nextParam && nextParam.startsWith(`/${locale}/`)) &&
        !incompatiblePrefixes.some(
          (prefix) => nextParam === prefix || nextParam!.startsWith(`${prefix}/`)
        );

      if (isCompatibleNext && nextParam) {
        router.push(nextParam);
      } else {
        router.push(`/${locale}${targetPortal}`);
      }
      router.refresh();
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
          <h1 className="text-2xl font-black text-white tracking-tight">{t('auth.signInTitle', 'Sign In')}</h1>
          <p className="text-xs text-slate-400">
            {t('auth.signInSubtitle', 'Access your courses, laboratory sandboxes, and student portal.')}
          </p>
        </div>

        {/* Prompt to Sign Up First */}
        <div className="p-3 bg-[#00C2FF]/10 border border-[#00C2FF]/25 rounded-2xl flex items-center justify-between gap-3 text-xs">
          <span className="text-slate-300">{t('auth.noAccount', "Don't have an account yet?")}</span>
          <Link
            href={`/${locale}/register`}
            className="px-3 py-1.5 rounded-lg bg-[#00C2FF] text-[#0A2540] font-bold text-[11px] hover:brightness-110 flex items-center gap-1 transition"
          >
            <UserPlus className="w-3.5 h-3.5" /> {t('auth.signUpFirst', 'Sign Up First')}
          </Link>
        </div>

        {/* Protected Route Authentication Prompt */}
        {authPromptReason === 'auth_required' && (
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-2.5 text-xs text-amber-300">
            <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
            <span>
              {nextRedirect?.includes('/student/courses')
                ? t('auth.authRequiredCourses', 'Please sign in as a Student to access My Courses and apply for enrollment.')
                : 'Authentication required. Please sign in to access your portal.'}
            </span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-2 text-xs text-rose-300 animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
            {isNotRegistered && (
              <div className="pt-1">
                <Link
                  href={`/${locale}/register`}
                  className="w-full py-2 px-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 font-bold flex items-center justify-center gap-1.5 hover:bg-rose-500/30 transition"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Go to Sign Up Page
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-xs text-emerald-300 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} autoComplete="off" className="space-y-4 text-xs relative z-10">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Portal Destination</label>
            <select
              value={role}
              onChange={(e) => setRole(parseUserRole(e.target.value))}
              className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
            >
              <option value="student">Student Dashboard (LMS)</option>
              <option value="instructor">Instructor / Teacher Studio</option>
              <option value="sme">SME Dashboard (Curriculum Expert)</option>
              <option value="school_admin">School Admin Dashboard</option>
              <option value="admin">System Administration (Restricted)</option>
            </select>
            {role === 'admin' && (
              <div className="mt-2 p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-[11px] text-amber-300 flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-amber-400 shrink-0" />
                <span>
                  Admin access is strictly restricted. Only authorized institutional administrators can sign in.
                </span>
              </div>
            )}
            {role === 'instructor' && (
              <div className="mt-2 p-2.5 rounded-xl bg-[#16E0BD]/10 border border-[#16E0BD]/30 text-[11px] text-[#16E0BD] flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-[#16E0BD] shrink-0" />
                <span>
                  Faculty access is strictly restricted to authorized instructors.
                </span>
              </div>
            )}
            {role === 'sme' && (
              <div className="mt-2 p-2.5 rounded-xl bg-orange-400/10 border border-orange-400/30 text-[11px] text-orange-300 flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-orange-400 shrink-0" />
                <span>
                  SME access is restricted to authorized Subject Matter Experts.
                </span>
              </div>
            )}
            {role === 'school_admin' && (
              <div className="mt-2 p-2.5 rounded-xl bg-rose-400/10 border border-rose-400/30 text-[11px] text-rose-300 flex items-start gap-2 animate-in fade-in">
                <ShieldCheck className="w-4 h-4 mt-0.5 text-rose-400 shrink-0" />
                <span>
                  School Admin access is restricted to authorized school administration officers.
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type="email"
                name="dac_portal_email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@example.com"
                className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-slate-300 font-semibold">Password</label>
              <Link href={`/${locale}/forgot-password`} className="text-[11px] text-[#00C2FF] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                required
                type={showPassword ? 'text' : 'password'}
                name="dac_portal_password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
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
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 disabled:opacity-60 shadow-lg shadow-[#00C2FF]/25 transition"
          >
            <span>{isSubmitting ? 'Signing In...' : t('auth.signInTitle', 'Sign In')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 border-t border-slate-800 pt-4 space-y-2">
          <div>
            Need an account?{' '}
            <Link href={`/${locale}/register`} className="text-[#00C2FF] font-bold hover:underline">
              Sign Up first
            </Link>
          </div>
          <div>
            <Link href={`/${locale}/portals`} className="text-slate-300 hover:text-[#16E0BD] underline">
              Choose Role Portal Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-slate-400">Loading portal sign-in...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}