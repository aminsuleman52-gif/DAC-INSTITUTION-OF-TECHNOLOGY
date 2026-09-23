import React from 'react';
import { INSTITUTION_INFO } from '@/lib/constants';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white">Contact DITRI</h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Connect with our academic administration, research directors, or tech transfer office.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6 text-xs text-slate-300">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-[#00C2FF]" />
            <span>{INSTITUTION_INFO.supportEmail}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-[#16E0BD]" />
            <span>WhatsApp Admissions: {INSTITUTION_INFO.admissionsWhatsApp}</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-[#E5A93C]" />
            <span>{INSTITUTION_INFO.location}</span>
          </div>
        </div>

        <form className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
          <div>
            <label className="text-slate-400">Your Name</label>
            <input type="text" className="w-full mt-1 p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white" />
          </div>
          <div>
            <label className="text-slate-400">Email Address</label>
            <input type="email" className="w-full mt-1 p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white" />
          </div>
          <div>
            <label className="text-slate-400">Message</label>
            <textarea rows={4} className="w-full mt-1 p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white" />
          </div>
          <button type="button" className="w-full py-2.5 bg-[#00C2FF] text-[#0A2540] font-bold rounded-lg">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}