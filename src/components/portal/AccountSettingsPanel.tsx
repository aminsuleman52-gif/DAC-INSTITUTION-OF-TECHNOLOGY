'use client';

import React, { useState, useEffect } from 'react';
import { Settings, User, Lock, Bell, Globe, Sun, Moon, Save, Check, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTheme } from '@/lib/themeContext';
import { useTranslation } from '@/lib/i18n';

interface AccountSettingsPanelProps {
  portalLabel: string;
}

export const AccountSettingsPanel: React.FC<AccountSettingsPanelProps> = ({ portalLabel }) => {
  const { user, updateUser, changePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const { locale, changeLocale } = useTranslation();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.email) setEmail(user.email);
      if (user.phone) setPhone(user.phone);
    }
  }, [user]);

  const hasMinLen = newPassword.length >= 6;
  const hasNumber = /\d/.test(newPassword);
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasSpecial = /[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(newPassword);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSavedMessage('');

    if (newPassword.trim()) {
      if (!currentPassword) {
        setErrorMessage('Please enter your current password to set a new password.');
        return;
      }
      if (!hasNumber || !hasMinLen || !hasUpper || !hasLower || !hasSpecial) {
        setErrorMessage('New password does not meet complexity requirements.');
        return;
      }

      const res = await changePassword(currentPassword, newPassword.trim());
      if (!res.success) {
        setErrorMessage(res.message);
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
    }

    const profileRes = await updateUser({ name, phone });
    if (!profileRes.success) {
      setErrorMessage(profileRes.message);
      return;
    }

    setSavedMessage('Profile, preferences, and security settings saved to PostgreSQL!');
    setTimeout(() => setSavedMessage(''), 5000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-[#00C2FF]" />
          <span>{portalLabel} Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your personal information, language, light/dark theme, and portal security.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {savedMessage && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-[#00C2FF]" /> Personal Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full p-3 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251..."
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>
          </div>
        </div>

        {/* Language & Theme Preferences */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#16E0BD]" /> Language & Theme Preferences
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-2">Interface Language</label>
              <div className="flex flex-wrap gap-2">
                {(['EN', 'OM', 'AM', 'AR'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => changeLocale(lang)}
                    className={`px-4 py-2.5 rounded-xl border font-bold transition cursor-pointer ${
                      locale.toUpperCase() === lang
                        ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-[#00C2FF]'
                    }`}
                  >
                    {lang === 'EN' ? 'English' : lang === 'OM' ? 'Afaan Oromo' : lang === 'AM' ? 'አማርኛ' : 'العربية'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-2">Display Theme</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 py-2.5 px-4 rounded-xl border font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  <Moon className="w-4 h-4" /> Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex-1 py-2.5 px-4 rounded-xl border font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                    theme === 'light'
                      ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}
                >
                  <Sun className="w-4 h-4" /> Light Mode
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security / Password */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#16E0BD]" /> Security & Password
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password to change"
                  className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4 text-[#00C2FF]" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep unchanged"
                  className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4 text-[#00C2FF]" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPassword.length > 0 && (
                <div className="mt-2 p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 grid grid-cols-2 gap-1.5 text-[11px]">
                  <span className={hasMinLen ? 'text-emerald-400' : 'text-slate-400'}>✓ 6+ chars</span>
                  <span className={hasNumber ? 'text-emerald-400' : 'text-slate-400'}>✓ Digit (0-9)</span>
                  <span className={hasUpper ? 'text-emerald-400' : 'text-slate-400'}>✓ Uppercase</span>
                  <span className={hasLower ? 'text-emerald-400' : 'text-slate-400'}>✓ Lowercase</span>
                  <span className={hasSpecial ? 'text-emerald-400' : 'text-slate-400'}>✓ Symbol (@$#)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#E5A93C]" /> Notifications & Alerts
          </h2>
          <div className="space-y-3 text-xs text-slate-300">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded accent-[#00C2FF] w-4 h-4" />
              <span>Email alerts for upcoming assignment, exam, and grading updates</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded accent-[#00C2FF] w-4 h-4" />
              <span>Institutional announcements and cohort reminders</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="px-8 py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-105 active:scale-95 shadow-lg shadow-[#00C2FF]/20 transition cursor-pointer"
        >
          <Save className="w-4 h-4" /> Save Profile Settings
        </button>
      </form>
    </div>
  );
};
