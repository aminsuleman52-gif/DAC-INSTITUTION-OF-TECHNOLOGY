'use client';

import React from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

const FAQS = [
  {
    q: 'Can I learn using only a mobile phone, or do I need a laptop?',
    a: 'All lessons, quizzes, AI Study Tutor support, and assignments work smoothly on mobile phones as well as laptops. Low-bandwidth adaptive streaming automatically optimizes video data usage. For physical robotics and advanced coding labs, hybrid in-person campus workstations are also available.',
  },
  {
    q: 'Which languages are supported across the platform?',
    a: 'You can switch the entire platform interface and receive multilingual support in English, Afaan Oromoo, Amharic (አማርኛ), and Arabic (العربية) with full RTL layout support.',
  },
  {
    q: 'How do payments and receipts work?',
    a: 'Add your chosen course to your cart and pay using Telebirr, CBE Birr, Awash Bank, or Visa/MasterCard. Your course is unlocked immediately after payment confirmation, and a downloadable official receipt with a unique Transaction ID is saved in your Student Billing portal.',
  },
  {
    q: 'How does the School of Kids (Ages 6–18) ensure child safety?',
    a: 'Every learner under 18 requires verified parent or guardian consent. Online sessions are moderated with no private unsupervised instructor-to-minor messaging, strict data minimization, and transparent parent progress tracking via the Parent Portal.',
  },
  {
    q: 'Are Cybersecurity labs safe and ethical?',
    a: 'Yes. All technical security demonstrations and penetration testing exercises run strictly inside isolated, intentionally vulnerable virtual sandboxes under instructor supervision and strict acceptable-use rules.',
  },
  {
    q: 'How can employers or universities verify DITRI certificates?',
    a: 'Every certificate carries a unique serial ID (e.g., DAC-2026-AI-884) that anyone can authenticate publicly on our Certificate Verification page.',
  },
];

export const FaqSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00C2FF] uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5" />
          {t('faq.badge', 'Frequently Asked Questions')}
        </span>
        <h2 className="text-3xl font-black text-white">
          {t('faq.title', 'Everything You Need to Know')}
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl bg-slate-900 border border-slate-800 open:border-[#00C2FF]/50 transition p-5 text-xs sm:text-sm"
          >
            <summary className="flex items-center justify-between gap-4 font-bold text-white cursor-pointer list-none">
              <span>{item.q}</span>
              <ChevronDown className="w-4 h-4 text-[#00C2FF] shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
};
