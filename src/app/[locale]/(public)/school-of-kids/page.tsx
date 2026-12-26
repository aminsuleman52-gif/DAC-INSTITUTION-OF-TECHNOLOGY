'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Rocket,
  ShieldCheck,
  CheckCircle2,
  Gamepad2,
  Sparkles,
  Cpu,
  Code2,
  Calendar,
  Award,
  HeartHandshake,
  Lock,
} from 'lucide-react';
import { SCHOOL_OF_KIDS_BLUEPRINT, SCHOOLS_CATALOG } from '@/lib/constants';
import { useTranslation } from '@/lib/i18n';
import { EnrollCourseButton } from '@/components/courses/EnrollCourseButton';

const DIVISION_CARDS = [
  {
    programId: 'prog-kids-explorers',
    title: 'Little Explorers',
    age: 'Ages 6–8',
    fee: '4,000–5,000 ETB / mo',
    focus: 'Play-based logic, patterns, creative drawing, basic STEM, construction & supervised digital awareness.',
    capstone: 'Build a model community using blocks & simple construction materials.',
    icon: Gamepad2,
  },
  {
    programId: 'prog-kids-creators',
    title: 'Young Creators',
    age: 'Ages 8–10',
    fee: '4,500–5,500 ETB / mo',
    focus: 'Computer fundamentals, Scratch, beginner game design, robotics foundations & digital safety.',
    capstone: 'Create an interactive educational game and a simple robot.',
    icon: Sparkles,
  },
  {
    programId: 'prog-kids-innovators',
    title: 'Junior Innovators',
    age: 'Ages 10–14',
    fee: '5,500–6,500 ETB / mo',
    focus: 'Python foundations, web development, Arduino, robotics, AI concepts, 3D design, IoT & cybersecurity basics.',
    capstone: 'Build an IoT prototype, educational website, or supervised AI demonstration.',
    icon: Cpu,
  },
  {
    programId: 'prog-kids-leaders',
    title: 'Future Tech Leaders',
    age: 'Ages 15–18',
    fee: '6,000–8,000 ETB / mo',
    focus: 'Advanced Python, full-stack development, AI applications, data science, cybersecurity, cloud & entrepreneurship.',
    capstone: 'Develop an application, AI prototype, or tech solution addressing a local problem.',
    icon: Code2,
  },
];

export default function SchoolOfKidsPage() {
  const { locale } = useTranslation();
  const kidsSchool = SCHOOLS_CATALOG.find((s) => s.id === 'sch-kids');

  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('10');
  const [division, setDivision] = useState('Junior Innovators (Ages 10–14)');
  const [languagePref, setLanguagePref] = useState('English + Afaan Oromoo');
  const [deliveryFormat, setDeliveryFormat] = useState('Regular In-Person Academy');
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) return;
    const ageGroupMatch = division.match(/Ages [0-9–-]+/);
    const ageGroup = ageGroupMatch ? ageGroupMatch[0] : 'Ages 10–14';
    try {
      const res = await fetch('/api/parent-consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentName: guardianName,
          parentEmail: guardianEmail,
          parentPhone: guardianPhone,
          studentName: `${childName} (Age ${childAge})`,
          ageGroup,
          preferredLanguage: languagePref,
          deliveryFormat,
          safeguardingAccepted: consentChecked,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Hero Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#0A2540] via-slate-900 to-[#061322] border border-[#00C2FF]/30 space-y-6 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-bold border border-[#16E0BD]/30">
          <Rocket className="w-4 h-4" /> SCHOOL OF KIDS • FUTURE INNOVATORS ACADEMY ({SCHOOL_OF_KIDS_BLUEPRINT.ageRange})
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
          {SCHOOL_OF_KIDS_BLUEPRINT.motto}
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          {kidsSchool?.detailedOverview}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href="#kids-registration"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-black text-xs"
          >
            Register Your Child
          </a>
          <Link
            href={`/${locale}/parent`}
            className="px-6 py-3 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-white font-bold text-xs flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-[#16E0BD]" /> Open Parent Portal
          </Link>
        </div>
      </div>

      {/* 4 Age Divisions */}
      <section className="space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#00C2FF] uppercase tracking-wider">Age Divisions & Curriculum</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">Structured Pathway from Ages 6 to 18</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {DIVISION_CARDS.map((div) => {
            const Icon = div.icon;
            return (
              <div key={div.title} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-[#16E0BD] border border-slate-700">
                      {div.age}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{div.title}</h3>
                  <div className="text-xs font-bold text-[#E5A93C]">{div.fee}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{div.focus}</p>
                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70 text-[11px] text-slate-300">
                    <strong className="text-white block mb-0.5">Example Capstone:</strong>
                    {div.capstone}
                  </div>
                </div>
                <EnrollCourseButton programId={div.programId} label="Enroll Division" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Delivery Formats & Assessment Weighting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#00C2FF]" /> Delivery Formats & Tuition Options
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {SCHOOL_OF_KIDS_BLUEPRINT.deliveryFormats.map((f) => (
              <div key={f.name} className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/70 space-y-1.5">
                <div className="font-bold text-white">{f.name}</div>
                <div className="text-[#16E0BD] font-bold">{f.fee}</div>
                <p className="text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#E5A93C]" /> Assessment & Project Weighting
          </h2>
          <div className="space-y-3 text-xs">
            {SCHOOL_OF_KIDS_BLUEPRINT.assessmentWeighting.map((a) => (
              <div key={a.component} className="space-y-1">
                <div className="flex justify-between text-slate-300 font-semibold">
                  <span>{a.component}</span>
                  <span className="text-[#00C2FF]">{a.weight}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#00C2FF] to-[#16E0BD]"
                    style={{ width: `${a.weight * 2.5}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Safeguarding & Core Values */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-emerald-500/30 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-400" /> Child Safeguarding & Privacy Charter
          </h2>
          <ul className="space-y-2.5 text-xs text-slate-300">
            {SCHOOL_OF_KIDS_BLUEPRINT.safeguardingRules.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-[#00C2FF]" /> 8 Institutional Core Values
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {SCHOOL_OF_KIDS_BLUEPRINT.coreValues.map((v) => (
              <div key={v.title} className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/60">
                <div className="font-bold text-[#00C2FF]">{v.title}</div>
                <div className="text-slate-400 text-[11px] mt-0.5">{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Guardian & Child Registration Form */}
      <section id="kids-registration" className="max-w-3xl mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-2xl">
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-black text-white">School of Kids Registration & Guardian Consent</h2>
          <p className="text-xs text-slate-400">
            Complete by parent or legal guardian for learners aged 6–18.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3 text-xs">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <div className="text-base font-bold text-white">Registration & Guardian Consent Recorded!</div>
            <p className="text-slate-300">
              Our Youth Academy coordinator will contact {guardianName} on {guardianPhone} to schedule {childName}&apos;s baseline placement and orientation.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Parent / Guardian Full Name</label>
                <input
                  required
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Guardian Email</label>
                <input
                  required
                  type="email"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Guardian WhatsApp / Phone</label>
                <input
                  required
                  type="tel"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  placeholder="+251..."
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Learner Full Name</label>
                <input
                  required
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Learner Age (6–18)</label>
                <input
                  required
                  type="number"
                  min={6}
                  max={18}
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Age Division</label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option>Little Explorers (Ages 6–8)</option>
                  <option>Young Creators (Ages 8–10)</option>
                  <option>Junior Innovators (Ages 10–14)</option>
                  <option>Future Tech Leaders (Ages 15–18)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Preferred Language</label>
                <select
                  value={languagePref}
                  onChange={(e) => setLanguagePref(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option>English + Afaan Oromoo</option>
                  <option>English + Amharic</option>
                  <option>English + Arabic</option>
                  <option>English Only</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Delivery Format</label>
                <select
                  value={deliveryFormat}
                  onChange={(e) => setDeliveryFormat(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option>Regular In-Person Academy</option>
                  <option>Online Academy</option>
                  <option>Holiday Technology Camp</option>
                  <option>School STEM Club</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-800/60 border border-slate-700 cursor-pointer">
              <input
                required
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 accent-[#00C2FF]"
              />
              <span className="text-slate-300">
                I confirm that I am the parent or legal guardian of the learner and consent to supervised participation under DITRI&apos;s Child Safeguarding & Data Protection Policy.
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-black cursor-pointer"
            >
              Submit Child Registration & Consent
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
