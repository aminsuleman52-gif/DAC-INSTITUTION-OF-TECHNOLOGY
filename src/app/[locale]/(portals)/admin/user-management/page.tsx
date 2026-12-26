'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, UserCheck, UserX } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UserManagementPage() {
  const { locale } = useTranslation();
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setUsers(Array.isArray(data?.users) ? data.users : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const toggleActive = async (row: AdminUserRow) => {
    if (row.email.toLowerCase() === user?.email?.toLowerCase()) {
      setNotice('You cannot suspend your own active admin account.');
      return;
    }
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: row.id, isActive: !row.isActive }),
    });
    if (res.ok) {
      setNotice(`${row.email} ${row.isActive ? 'suspended' : 'activated'}.`);
      loadUsers();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">User Accounts &amp; Role Permissions</h1>
        <Link
          href={`/${locale}/admin?tab=users`}
          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Admin Console
        </Link>
      </div>
      {notice && (
        <div className="p-3 rounded-xl bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-[#00C2FF] text-xs">
          {notice}
        </div>
      )}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
        <p className="text-slate-400">
          Configured Role-Based Access Control (RBAC): Student, Instructor, and Administrator. Total accounts: {users.length}
        </p>
        {loading ? (
          <p className="text-slate-400">Loading accounts...</p>
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={u.id}
                className="p-3.5 bg-slate-800/60 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-white">
                    {u.name} <span className="text-[#00C2FF] uppercase text-[10px]">({u.role})</span>
                  </div>
                  <div className="text-slate-400">{u.email} • Joined {u.createdAt}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(u)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-[#00C2FF] text-slate-200 flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
                >
                  {u.isActive ? (
                    <UserX className="w-3.5 h-3.5 text-rose-400" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  {u.isActive ? 'Suspend' : 'Activate'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
