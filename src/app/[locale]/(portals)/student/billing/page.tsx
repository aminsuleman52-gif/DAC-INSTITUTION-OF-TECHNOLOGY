'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  Printer,
  X,
  Sparkles,
  Layers,
  ShieldCheck,
  Calendar,
  CreditCard,
  Building2,
  Cpu,
  Award,
  Terminal,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

interface BillCourseItem {
  code: string;
  title: string;
  school: string;
  credits: number;
  priceETB: number;
  priceUSD: number;
}

interface StudentBill {
  id: string;
  invoiceFile: string;
  cohort: string;
  date: string;
  paymentMethod: string;
  referenceNumber: string;
  status: 'PAID & VERIFIED' | 'PROCESSING';
  coursesCount: number;
  totalETB: number;
  totalUSD: number;
  courses: BillCourseItem[];
  includedFeatures: {
    iconName: string;
    title: string;
    desc: string;
  }[];
}

const STUDENT_BILLS: StudentBill[] = [
  {
    id: 'BILL-2026-08',
    invoiceFile: 'DAC-TUITION-RECEIPT-FALL2026.pdf',
    cohort: 'Fall Cohort 2026 (Active)',
    date: 'August 10, 2026',
    paymentMethod: 'Telebirr SuperApp Digital Checkout',
    referenceNumber: 'TB-99238128-ETH',
    status: 'PAID & VERIFIED',
    coursesCount: 2,
    totalETB: 48000,
    totalUSD: 400,
    courses: [
      {
        code: 'AI-401',
        title: 'Generative AI & LLM Systems Professional',
        school: 'School of Artificial Intelligence & Data Systems',
        credits: 4,
        priceETB: 28000,
        priceUSD: 235,
      },
      {
        code: 'AI-402',
        title: 'Deep Learning & Neural Architectures Lab',
        school: 'School of Artificial Intelligence & Data Systems',
        credits: 3,
        priceETB: 20000,
        priceUSD: 165,
      },
    ],
    includedFeatures: [
      {
        iconName: 'gpu',
        title: 'Dedicated Cloud GPU Sandbox',
        desc: 'Direct cluster access to NVIDIA A100/H100 compute nodes for model fine-tuning.',
      },
      {
        iconName: 'mentorship',
        title: '1-on-1 Faculty Mentorship',
        desc: 'Weekly private code review and office hours with appointed DITRI AI fellows.',
      },
      {
        iconName: 'certificate',
        title: 'Blockchain-Verified Certificate',
        desc: 'Cryptographically signed institutional graduation credential with QR verification.',
      },
      {
        iconName: 'career',
        title: 'Digital Campus Incubator Access',
        desc: 'Direct pipeline to tech partner hiring pools and venture research hackathons.',
      },
    ],
  },
  {
    id: 'BILL-2026-04',
    invoiceFile: 'DAC-TUITION-RECEIPT-SPRING2026.pdf',
    cohort: 'Spring Cohort 2026 (Completed)',
    date: 'April 02, 2026',
    paymentMethod: 'Commercial Bank of Ethiopia (CBE Birr)',
    referenceNumber: 'CBE-4401928-ADDIS',
    status: 'PAID & VERIFIED',
    coursesCount: 1,
    totalETB: 42000,
    totalUSD: 350,
    courses: [
      {
        code: 'SEC-301',
        title: 'SOC Operations & Ethical Hacking Lab',
        school: 'School of Cybersecurity & Intelligence Defense',
        credits: 4,
        priceETB: 42000,
        priceUSD: 350,
      },
    ],
    includedFeatures: [
      {
        iconName: 'cyber',
        title: 'Isolated Cyber Range Sandbox',
        desc: 'Virtual threat simulation environment with live offensive & defensive scenarios.',
      },
      {
        iconName: 'mentorship',
        title: 'Senior Security Lead Reviews',
        desc: 'Lab triage assessments verified by certified security operation center instructors.',
      },
      {
        iconName: 'certificate',
        title: 'CEH-Aligned Verification Seal',
        desc: 'Permanent cryptographic record of completed packet forensics and intrusion labs.',
      },
    ],
  },
  {
    id: 'BILL-2026-01',
    invoiceFile: 'DAC-INSTITUTIONAL-MATRICULATION-2026.pdf',
    cohort: 'Annual Matriculation 2026',
    date: 'January 15, 2026',
    paymentMethod: 'Telebirr Institutional Gateway',
    referenceNumber: 'TB-1029384-REG',
    status: 'PAID & VERIFIED',
    coursesCount: 1,
    totalETB: 2500,
    totalUSD: 25,
    courses: [
      {
        code: 'ADM-100',
        title: 'Institutional Matriculation & Digital LMS Identity License',
        school: 'DAC Institute Office of Academic Registrar',
        credits: 1,
        priceETB: 2500,
        priceUSD: 25,
      },
    ],
    includedFeatures: [
      {
        iconName: 'library',
        title: 'Comprehensive Global Library Access',
        desc: 'Unlimited reading room access across all 8 DAC schools and research journals.',
      },
      {
        iconName: 'career',
        title: 'Lifetime Campus LMS Profile',
        desc: 'Lifelong portal authentication, student transcript preservation, and affiliate rights.',
      },
    ],
  },
];

export default function StudentBillingPage() {
  const { user } = useAuth();
  const [selectedBill, setSelectedBill] = useState<StudentBill | null>(null);

  const studentName = user?.name || 'Dawit Kebede Tadesse';
  const studentEmail = user?.email || 'student@dacinstitute.edu.et';

  // Overall totals
  const totalCoursesPurchased = STUDENT_BILLS.reduce((sum, b) => sum + b.coursesCount, 0);
  const totalTuitionETB = STUDENT_BILLS.reduce((sum, b) => sum + b.totalETB, 0);
  const totalTuitionUSD = STUDENT_BILLS.reduce((sum, b) => sum + b.totalUSD, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5" /> Official Tuition Dossier & Bills
          </div>
          <h1 className="text-3xl font-black text-white">Student Bills & Tuition Invoices</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Certified institutional payment statements, course breakdowns, and bundled laboratory features for{' '}
            <strong className="text-white">{studentName}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Full Ledger
          </button>
        </div>
      </div>

      {/* High-Level Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{totalCoursesPurchased} Courses</div>
            <div className="text-xs text-slate-400">Total Courses Enrolled & Paid</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{totalTuitionETB.toLocaleString()} ETB</div>
            <div className="text-xs text-slate-400">(${totalTuitionUSD.toLocaleString()} USD Total Paid)</div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{STUDENT_BILLS.length} Official Files</div>
            <div className="text-xs text-slate-400">100% Settled & Institutionally Audited</div>
          </div>
        </div>
      </div>

      {/* Bill Files List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#00C2FF]" />
            Official Tuition Receipt Files
          </h2>
          <span className="text-xs text-slate-400">Click any bill file to view complete certificate receipt</span>
        </div>

        <div className="space-y-5">
          {STUDENT_BILLS.map((bill) => (
            <div
              key={bill.id}
              className="p-6 bg-slate-900 border border-slate-800 rounded-3xl hover:border-[#00C2FF]/60 transition shadow-2xl space-y-5"
            >
              {/* File Header Bar */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-mono text-sm font-bold text-white flex items-center gap-2">
                      <span>{bill.invoiceFile}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        {bill.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{bill.cohort}</span>
                      <span>•</span>
                      <span>{bill.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBill(bill)}
                    className="px-4 py-2 rounded-xl bg-[#00C2FF]/15 hover:bg-[#00C2FF] text-[#00C2FF] hover:text-[#0A2540] text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" /> View File Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBill(bill);
                      setTimeout(() => window.print(), 300);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> PDF
                  </button>
                </div>
              </div>

              {/* Courses Breakdown for this Bill */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-semibold">
                    Enrolled Courses ({bill.coursesCount} Course{bill.coursesCount > 1 ? 's' : ''})
                  </span>
                  <span className="text-white font-mono font-bold">
                    Bill Total: <span className="text-[#00C2FF]">{bill.totalETB.toLocaleString()} ETB</span> (${bill.totalUSD} USD)
                  </span>
                </div>

                <div className="space-y-2">
                  {bill.courses.map((course) => (
                    <div
                      key={course.code}
                      className="p-3.5 bg-slate-800/60 rounded-xl border border-slate-700/60 flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-700 font-mono text-[10px] text-slate-300 font-bold">
                            {course.code}
                          </span>
                          <span className="font-bold text-white">{course.title}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">{course.school} • {course.credits} Credits</div>
                      </div>

                      <div className="sm:text-right font-mono font-bold text-emerald-400 text-xs">
                        {course.priceETB.toLocaleString()} ETB <span className="text-slate-500 font-normal">(${course.priceUSD})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Included Features & Futures */}
              <div className="pt-2">
                <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#16E0BD]" />
                  <span>Bundled Features & Laboratory Benefits Included:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {bill.includedFeatures.map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 flex items-start gap-2.5 text-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#16E0BD] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-200">{feat.title}</div>
                        <div className="text-[11px] text-slate-400 leading-tight mt-0.5">{feat.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Settlement Reference footer */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap justify-between items-center text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <span>Gateway: {bill.paymentMethod}</span>
                </div>
                <div className="font-mono text-slate-500">Ref: {bill.referenceNumber}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* OFFICIAL FILE RECEIPT MODAL */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-3xl p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedBill(null)}
              className="absolute right-6 top-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Official Receipt Header */}
            <div className="border-b-2 border-slate-900 pb-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src="/branding/dac-logo.png"
                    alt="DAC Logo"
                    className="w-12 h-12 rounded-full object-contain bg-slate-900 p-1"
                  />
                  <div>
                    <h2 className="text-xl font-black tracking-tight text-slate-900">
                      DAC INSTITUTION OF TECHNOLOGY
                    </h2>
                    <p className="text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                      Digital Research Institute • Academic Bursar's Office
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full inline-block">
                    PAID & VERIFIED
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">
                    {selectedBill.referenceNumber}
                  </div>
                </div>
              </div>
            </div>

            {/* Receipt Info Sheet */}
            <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">Student Name:</span>
                <strong className="text-sm text-slate-900">{studentName}</strong>
                <span className="text-slate-600 block text-[11px]">{studentEmail}</span>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Document File ID:</span>
                <strong className="text-sm font-mono text-slate-900">{selectedBill.invoiceFile}</strong>
                <span className="text-slate-600 block text-[11px]">{selectedBill.date}</span>
              </div>
            </div>

            {/* Enrolled Courses Table */}
            <div className="mb-6">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Purchased Courses & Tuition
              </div>
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                  <tr>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Course Title</th>
                    <th className="py-2.5 px-3">Credits</th>
                    <th className="py-2.5 px-3 text-right">Tuition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedBill.courses.map((c) => (
                    <tr key={c.code}>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">{c.code}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{c.title}</td>
                      <td className="py-2.5 px-3 text-slate-600">{c.credits} CR</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        {c.priceETB.toLocaleString()} ETB
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-slate-50 border-t-2 border-slate-900 font-bold">
                  <tr>
                    <td colSpan={3} className="py-3 px-3 text-right text-slate-700">
                      Total Tuition Paid ({selectedBill.coursesCount} Course{selectedBill.coursesCount > 1 ? 's' : ''}):
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-base text-slate-900">
                      {selectedBill.totalETB.toLocaleString()} ETB (${selectedBill.totalUSD} USD)
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Features Included List */}
            <div className="mb-6 bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs">
              <div className="font-bold text-blue-950 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-700" /> Included Institutional Features:
              </div>
              <ul className="space-y-1.5 text-blue-900">
                {selectedBill.includedFeatures.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>{f.title}:</strong> {f.desc}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Official Stamp & Sign */}
            <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-[11px] text-slate-500">
              <div>
                <div>Payment Method: <strong>{selectedBill.paymentMethod}</strong></div>
                <div>Status: <strong>Electronic Clearance Verified</strong></div>
              </div>
              <div className="text-center">
                <div className="w-24 border-b border-slate-400 pb-1 mb-1 font-serif italic text-slate-700">
                  DITRI Registrar
                </div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">
                  Official Academic Seal
                </div>
              </div>
            </div>

            {/* Print/Download Button */}
            <div className="mt-6 flex justify-end gap-3 print:hidden">
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-6 py-2.5 rounded-xl bg-[#0A2540] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 shadow-lg"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}