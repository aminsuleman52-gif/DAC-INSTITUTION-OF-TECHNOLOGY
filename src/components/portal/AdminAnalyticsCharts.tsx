'use client';

import React from 'react';
import { BarChart3, PieChart, TrendingUp, Star } from 'lucide-react';

interface RoleCounts {
  students: number;
  instructors: number;
  smes: number;
  schoolAdmins: number;
  admins: number;
}

interface SchoolMetric {
  id: string;
  title: string;
  programsCount: number;
  publishedCount: number;
  enrollmentsCount: number;
}

interface AdminAnalyticsChartsProps {
  roleCounts: RoleCounts;
  schools: SchoolMetric[];
  completedRevenueETB: number;
  pendingRevenueETB: number;
  completedOrdersCount: number;
  pendingOrdersCount: number;
  gradedSubmissionsCount: number;
  pendingSubmissionsCount: number;
  smeApprovedCount: number;
  smePendingOrRevisionCount: number;
  smeAvgRating: number;
  admissionsAcceptedCount: number;
  admissionsPendingCount: number;
}

export function AdminAnalyticsCharts({
  roleCounts,
  schools,
  completedRevenueETB,
  pendingRevenueETB,
  completedOrdersCount,
  pendingOrdersCount,
  gradedSubmissionsCount,
  pendingSubmissionsCount,
  smeApprovedCount,
  smePendingOrRevisionCount,
  smeAvgRating,
  admissionsAcceptedCount,
  admissionsPendingCount,
}: AdminAnalyticsChartsProps) {
  const roleSlices = [
    { label: 'Students', value: roleCounts.students, color: '#00C2FF' },
    { label: 'Instructors', value: roleCounts.instructors, color: '#16E0BD' },
    { label: 'SMEs', value: roleCounts.smes, color: '#FB923C' },
    { label: 'School Admins', value: roleCounts.schoolAdmins, color: '#F43F5E' },
    { label: 'System Admins', value: roleCounts.admins, color: '#FBBF24' },
  ];

  const totalUsers = roleSlices.reduce((s, r) => s + r.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const arcSegments = roleSlices.map((slice) => {
    const fraction = totalUsers > 0 ? slice.value / totalUsers : 0;
    const dashArray = `${fraction * circumference} ${circumference}`;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return { ...slice, fraction, dashArray, dashOffset };
  });

  const maxEnrollments = Math.max(1, ...schools.map((s) => s.enrollmentsCount));
  const maxPrograms = Math.max(1, ...schools.map((s) => s.programsCount));

  const totalOrders = completedOrdersCount + pendingOrdersCount;
  const completedOrdersPct = totalOrders > 0 ? Math.round((completedOrdersCount / totalOrders) * 100) : 0;

  const totalSubs = gradedSubmissionsCount + pendingSubmissionsCount;
  const gradedPct = totalSubs > 0 ? Math.round((gradedSubmissionsCount / totalSubs) * 100) : 0;

  const totalSme = smeApprovedCount + smePendingOrRevisionCount;
  const smeApprovedPct = totalSme > 0 ? Math.round((smeApprovedCount / totalSme) * 100) : 0;

  const totalAdmissions = admissionsAcceptedCount + admissionsPendingCount;
  const admissionsAcceptedPct =
    totalAdmissions > 0 ? Math.round((admissionsAcceptedCount / totalAdmissions) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 1. Role Distribution Donut Chart */}
      <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#00C2FF]" /> Campus Role Distribution
            </h2>
            <p className="text-[11px] text-slate-400">Live PostgreSQL user breakdown across all 5 roles</p>
          </div>
          <span className="text-xs font-mono font-bold text-[#16E0BD]">{totalUsers} Total</span>
        </div>

        <div className="flex items-center justify-center py-2">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="18"
              />
              {arcSegments.map((seg) =>
                seg.value > 0 ? (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="butt"
                  />
                ) : null
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-white">{totalUsers}</span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">Accounts</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          {roleSlices.map((slice) => {
            const pct = totalUsers > 0 ? Math.round((slice.value / totalUsers) * 100) : 0;
            return (
              <div key={slice.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-slate-300">{slice.label}</span>
                </div>
                <span className="font-bold text-white">
                  {slice.value} <span className="text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Academic Schools Bar Chart */}
      <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#16E0BD]" /> Schools Activity Graph
            </h2>
            <p className="text-[11px] text-slate-400">Enrollments &amp; programs per Academic School</p>
          </div>
          <span className="text-xs font-mono font-bold text-[#00C2FF]">{schools.length} Schools</span>
        </div>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1 text-xs">
          {schools.map((s) => {
            const enrollWidth = Math.max(4, Math.round((s.enrollmentsCount / maxEnrollments) * 100));
            const progWidth = Math.max(8, Math.round((s.programsCount / maxPrograms) * 100));
            return (
              <div key={s.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200 truncate">{s.title.replace('School of ', '')}</span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {s.enrollmentsCount} enr • {s.publishedCount}/{s.programsCount} prog
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00C2FF] to-[#16E0BD]"
                      style={{ width: `${s.enrollmentsCount > 0 ? enrollWidth : 0}%` }}
                    />
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400/80"
                      style={{ width: `${progWidth}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 pt-2 border-t border-slate-800 text-[10px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2 rounded-full bg-[#00C2FF]" /> Enrollments
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1.5 rounded-full bg-amber-400/80" /> Programs
          </span>
        </div>
      </div>

      {/* 3. Institutional Operations & Quality Gauges */}
      <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" /> Operations &amp; Quality Health
            </h2>
            <p className="text-[11px] text-slate-400">Revenue, SME QA, Grading &amp; Admissions</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-300" /> {smeAvgRating.toFixed(1)}/5
          </span>
        </div>

        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-300 font-semibold">Tuition Revenue Cleared</span>
              <span className="font-bold text-emerald-400">
                {completedRevenueETB.toLocaleString()} ETB ({completedOrdersPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#16E0BD]"
                style={{ width: `${completedOrdersPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">
              {completedOrdersCount} Completed • {pendingOrdersCount} Pending ({pendingRevenueETB.toLocaleString()} ETB)
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-300 font-semibold">SME Curriculum QA Approval</span>
              <span className="font-bold text-orange-300">{smeApprovedPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300"
                style={{ width: `${smeApprovedPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">
              {smeApprovedCount} Approved • {smePendingOrRevisionCount} Review / Revision
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-300 font-semibold">Instructor Lab Grading Rate</span>
              <span className="font-bold text-[#00C2FF]">{gradedPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00C2FF] to-blue-500"
                style={{ width: `${gradedPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">
              {gradedSubmissionsCount} Graded • {pendingSubmissionsCount} Pending Evaluation
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-300 font-semibold">Admissions Approval Progress</span>
              <span className="font-bold text-rose-300">{admissionsAcceptedPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-400"
                style={{ width: `${admissionsAcceptedPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400">
              {admissionsAcceptedCount} Accepted • {admissionsPendingCount} In Pipeline
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
