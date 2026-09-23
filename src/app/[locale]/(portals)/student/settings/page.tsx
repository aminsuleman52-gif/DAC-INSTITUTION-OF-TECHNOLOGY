'use client';

import React, { useState } from 'react';
import { Settings, User, Mail, Lock, Bell, Globe, Save, Check, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function StudentSettingsPage() {
  const { user, updateUser, changePassword } = useAuth();

  const [name, setName] = useState(user?.name || 'Student');
  const [email, setEmail] = useState(user?.email || 'student@dacinstitute.edu.et');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Sync state when active user loads
  React.useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.email) setEmail(user.email);
      try {
        const users = JSON.parse(localStorage.getItem('dac_registered_users') || '[]');
        const found = users.find((u: any) => u.email.toLowerCase() === user.email.toLowerCase());
        if (found && found.password) {
          setCurrentPassword(found.password);
        } else {
          setCurrentPassword('Password@123');
        }
      } catch (e) {
        setCurrentPassword('Password@123');
      }
    }
  }, [user]);

  // Live password validation checks
  const hasMinLen = newPassword.length >= 6;
  const hasNumber = /\d/.test(newPassword);
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasLower = /[a-z]/.test(newPassword);
  const hasSpecial = /[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(newPassword);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSavedMessage('');

    // If new password is provided, attempt to change password
    if (newPassword.trim()) {
      if (!hasNumber) {
        setErrorMessage('New password must contain at least one numeric number (0-9).');
        return;
      }
      if (!hasMinLen) {
        setErrorMessage('New password must be at least 6 characters long.');
        return;
      }
      if (!hasUpper) {
        setErrorMessage('New password must contain at least one capital letter (A-Z).');
        return;
      }
      if (!hasLower) {
        setErrorMessage('New password must contain at least one small letter (a-z).');
        return;
      }
      if (!hasSpecial) {
        setErrorMessage('New password must contain at least one special symbol or hashtag (e.g. @, $, #).');
        return;
      }

      const res = changePassword(currentPassword, newPassword.trim());
      if (!res.success) {
        setErrorMessage(res.message);
        return;
      }
      setCurrentPassword(newPassword.trim());
      setNewPassword('');
    }

    updateUser({ name, email });
    setSavedMessage(
      newPassword.trim()
        ? 'Your profile settings and new password have been updated and securely saved!'
        : 'Profile details saved successfully!'
    );
    setTimeout(() => setSavedMessage(''), 5000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-[#00C2FF]" />
          <span>Account & Profile Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your personal information, notification preferences, and student portal security.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center gap-2.5 text-xs text-rose-300 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {savedMessage && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Details */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-[#00C2FF]" /> Personal Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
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
                  className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                  aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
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
                  className="w-full pl-3.5 pr-11 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white transition"
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4 text-[#00C2FF]" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Live Password Strength Checklist */}
              {newPassword.length > 0 && (
                <div className="mt-2.5 p-3 rounded-xl bg-slate-800/90 border border-slate-700 grid grid-cols-2 gap-2 text-[11px] animate-in fade-in">
                  <div className={`flex items-center gap-1.5 font-medium ${hasNumber ? 'text-emerald-400 font-bold' : 'text-amber-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${hasNumber ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Number (0-9) Req</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${hasMinLen ? 'text-emerald-400' : 'text-slate-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${hasMinLen ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Min 6 characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${hasUpper ? 'text-emerald-400' : 'text-slate-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${hasUpper ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Uppercase (A-Z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${hasLower ? 'text-emerald-400' : 'text-slate-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${hasLower ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Lowercase (a-z)</span>
                  </div>
                  <div className={`flex items-center gap-1.5 font-medium ${hasSpecial ? 'text-emerald-400' : 'text-slate-400'}`}>
                    <Check className={`w-3.5 h-3.5 ${hasSpecial ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Symbol (@ $ # !)</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#E5A93C]" /> Notifications & Alerts
          </h2>

          <div className="space-y-3 text-xs text-slate-300">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded accent-[#00C2FF] w-4 h-4" />
              <span>Email alerts for upcoming assignment and lab deadlines</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded accent-[#00C2FF] w-4 h-4" />
              <span>Telegram bot notifications for incubator hackathons and webinars</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded accent-[#00C2FF] w-4 h-4" />
              <span>Institutional announcement digest</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="px-8 py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-105 active:scale-95 shadow-lg shadow-[#00C2FF]/20 transition"
          >
            {savedMessage ? (
              <>
                <Check className="w-4 h-4" /> Saved Successfully!
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Profile Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
