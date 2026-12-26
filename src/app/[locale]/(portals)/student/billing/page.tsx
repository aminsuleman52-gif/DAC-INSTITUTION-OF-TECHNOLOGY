'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Download,
  CheckCircle2,
  Printer,
  X,
  CreditCard,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTranslation } from '@/lib/i18n';

interface BillingReceipt {
  id: string;
  transactionId: string;
  studentName: string;
  studentEmail: string;
  couponCode: string | null;
  discountPercent: number;
  totalUSD: number;
  totalETB: number;
  paymentMethod: string;
  paymentReference: string | null;
  status: string;
  createdAt: string;
  courses: { programId: string; title: string; school: string; priceUSD: number; priceETB: number }[];
}

export default function StudentBillingPage() {
  const { user } = useAuth();
  const { locale } = useTranslation();
  const [receipts, setReceipts] = useState<BillingReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<BillingReceipt | null>(null);

  useEffect(() => {
    setLoading(true);
    if (!user?.email) {
      setLoading(false);
      return;
    }
    fetch('/api/student/billing', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { receipts: [] }))
      .then((data) => setReceipts(Array.isArray(data?.receipts) ? data.receipts : []))
      .finally(() => setLoading(false));
  }, [user?.email]);

  const handleDownloadReceipt = (r: BillingReceipt) => {
    const lines = [
      '====================================================',
      'DAC INSTITUTE OF TECHNOLOGY, RESEARCH AND INNOVATION',
      'OFFICIAL TUITION PAYMENT RECEIPT',
      '====================================================',
      `Transaction ID   : ${r.transactionId}`,
      `Payment Status   : ${r.status}`,
      `Transaction Date : ${r.createdAt}`,
      `Student Name     : ${r.studentName}`,
      `Student Email    : ${r.studentEmail}`,
      `Payment Method   : ${r.paymentMethod}`,
      `Reference Code   : ${r.paymentReference || 'N/A'}`,
      '----------------------------------------------------',
      'ENROLLED COURSES:',
      ...r.courses.map(
        (c, i) => `  ${i + 1}. ${c.title} (${c.school}) - ${c.priceETB.toLocaleString()} ETB ($${c.priceUSD})`
      ),
      '----------------------------------------------------',
      ...(r.discountPercent > 0 ? [`Discount (${r.couponCode}) : ${r.discountPercent}%`] : []),
      `TOTAL PAID       : ${r.totalETB.toLocaleString()} ETB ($${r.totalUSD} USD)`,
      '====================================================',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DITRI-Receipt-${r.transactionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-[#00C2FF]" />
            <span>Transactions & Payment Receipts</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Official tuition invoices and verified payment receipts for{' '}
            <span className="text-[#00C2FF] font-semibold">{user?.name || 'Student'}</span>.
          </p>
        </div>

        <Link
          href={`/${locale}/courses`}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] text-xs font-bold self-start"
        >
          Enroll in Another Course
        </Link>
      </div>

      {loading ? (
        <div className="p-10 text-center rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          Loading payment receipts...
        </div>
      ) : receipts.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <h2 className="text-base font-bold text-white">No Transactions Yet</h2>
          <p className="text-xs text-slate-400">Your course payment receipts will appear here after checkout.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {receipts.map((r) => (
            <div
              key={r.id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5 text-xs"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono font-bold text-[#00C2FF] text-sm">{r.transactionId}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold text-[10px] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {r.status}
                  </span>
                </div>
                <div className="text-white font-semibold">
                  {r.courses.map((c) => c.title).join(', ') || 'Course Enrollment'}
                </div>
                <div className="flex flex-wrap gap-4 text-slate-400 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {r.createdAt}
                  </span>
                  <span>Method: {r.paymentMethod}</span>
                  {r.paymentReference && <span>Ref: {r.paymentReference}</span>}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right mr-2">
                  <div className="text-base font-black text-white">{r.totalETB.toLocaleString()} ETB</div>
                  <div className="text-[11px] text-slate-400">${r.totalUSD} USD</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(r)}
                  className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#00C2FF]" /> View Receipt
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadReceipt(r)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Receipt Inspection & Print Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-7 space-y-5 text-xs">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <div className="text-[10px] font-bold text-[#00C2FF] uppercase tracking-wider">
                  DAC Institute of Technology, Research and Innovation
                </div>
                <h2 className="text-xl font-black text-white mt-1">Official Tuition Receipt</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="p-1.5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-800/60 border border-slate-700">
              <div>
                <div className="text-slate-400">Transaction ID</div>
                <div className="font-mono font-bold text-[#00C2FF]">{selectedReceipt.transactionId}</div>
              </div>
              <div>
                <div className="text-slate-400">Date & Status</div>
                <div className="font-semibold text-white">{selectedReceipt.createdAt}</div>
                <div className="text-emerald-400 font-bold">{selectedReceipt.status}</div>
              </div>
              <div>
                <div className="text-slate-400">Student Information</div>
                <div className="font-bold text-white">{selectedReceipt.studentName}</div>
                <div className="text-slate-400">{selectedReceipt.studentEmail}</div>
              </div>
              <div>
                <div className="text-slate-400">Payment Method</div>
                <div className="font-bold text-white">{selectedReceipt.paymentMethod}</div>
                <div className="font-mono text-slate-400">{selectedReceipt.paymentReference || 'Verified'}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-slate-300">Course Breakdown</div>
              {selectedReceipt.courses.map((c, idx) => (
                <div key={idx} className="flex justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
                  <div>
                    <div className="font-bold text-white">{c.title}</div>
                    <div className="text-[11px] text-slate-400">{c.school}</div>
                  </div>
                  <div className="text-right font-bold text-white">
                    {c.priceETB.toLocaleString()} ETB (${c.priceUSD})
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center border-t border-slate-800 pt-4 text-sm font-black text-white">
              <span>Total Paid</span>
              <span>
                {selectedReceipt.totalETB.toLocaleString()} ETB (${selectedReceipt.totalUSD} USD)
              </span>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" /> Verified Institutional Record
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadReceipt(selectedReceipt)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
