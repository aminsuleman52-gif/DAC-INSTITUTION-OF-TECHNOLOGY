import React from 'react';

export default function UserManagementPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">User Accounts & Role Permissions</h1>
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
        <p className="text-slate-400">Configured Role-Based Access Control (RBAC): Student, Instructor, Admin, and Researcher.</p>
        <div className="p-3 bg-slate-800/60 rounded-xl text-slate-300">
          Total Active Users: 10,000+ across all academic academies.
        </div>
      </div>
    </div>
  );
}