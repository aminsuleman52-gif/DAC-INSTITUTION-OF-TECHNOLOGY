'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  Video,
  FileCode,
  BookOpen,
  CheckCircle2,
  Trash2,
  Save,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface ModuleItem {
  id: string;
  title: string;
  course: string;
  videoUrl: string;
  thumbnailUrl?: string;
  labPrompt: string;
  durationMinutes: number;
  date: string;
}

const INITIAL_MODULES: ModuleItem[] = [
  {
    id: 'mod-1',
    title: 'LoRA & QLoRA Parameter-Efficient Fine-Tuning Pipeline',
    course: 'Generative AI & LLM Systems Professional',
    videoUrl: 'https://cdn.dacinstitute.edu.et/lectures/lora-finetuning.mp4',
    thumbnailUrl: '/branding/dac-logo.png',
    labPrompt: 'Implement 4-bit NF4 quantization using BitsAndBytes and train on Llama-3-8B.',
    durationMinutes: 75,
    date: 'Sep 18, 2026',
  },
  {
    id: 'mod-2',
    title: 'Wireshark Advanced Packet Analysis & Incident Forensics',
    course: 'SOC Operations & Ethical Hacking Lab',
    videoUrl: 'https://cdn.dacinstitute.edu.et/lectures/wireshark-triage.mp4',
    thumbnailUrl: '/branding/dac-logo.png',
    labPrompt: 'Detect and reconstruct exfiltrated DNS tunneling packets from the capture dump.',
    durationMinutes: 90,
    date: 'Sep 12, 2026',
  },
];

export default function CourseBuilderPage() {
  const { locale } = useTranslation();
  const [modules, setModules] = useState<ModuleItem[]>(INITIAL_MODULES);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('Generative AI & LLM Systems Professional');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [labPrompt, setLabPrompt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('dac_instructor_modules');
      if (stored) {
        setModules(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSaveModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newModule: ModuleItem = {
      id: `mod-${Date.now()}`,
      title: title.trim(),
      course,
      videoUrl: videoUrl.trim() || '/videos/sample-lesson.mp4',
      thumbnailUrl: thumbnailUrl.trim() || '/branding/dac-logo.png',
      labPrompt: labPrompt.trim() || 'Complete laboratory requirements specified in syllabus repository.',
      durationMinutes: parseInt(durationMinutes) || 60,
      date: 'Just now',
    };

    const updated = [newModule, ...modules];
    setModules(updated);
    try {
      localStorage.setItem('dac_instructor_modules', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    setTitle('');
    setVideoUrl('');
    setThumbnailUrl('');
    setLabPrompt('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDeleteModule = (id: string) => {
    const updated = modules.filter((m) => m.id !== id);
    setModules(updated);
    try {
      localStorage.setItem('dac_instructor_modules', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Top Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/instructor`}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio Overview
        </Link>
      </div>

      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <PlusCircle className="w-8 h-8 text-[#00C2FF]" />
          <span>Curriculum & Module Builder</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Publish laboratory modules, video masterclasses, and hands-on repository challenges directly to students.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-xs text-emerald-300 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Module published successfully to Digital Campus LMS!</span>
        </div>
      )}

      {/* Media Guide Callout */}
      <div className="p-4 rounded-2xl bg-[#00C2FF]/10 border border-[#00C2FF]/30 text-xs space-y-2">
        <div className="font-bold text-[#00C2FF] flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> Video & Thumbnail Asset Placement Guide
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="font-semibold text-white block mb-1">📹 Video Files:</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Place in <code className="text-[#00C2FF] bg-black/40 px-1 py-0.5 rounded">public/videos/</code> (e.g. <code className="text-white">/videos/lesson1.mp4</code>) or enter a YouTube/Vimeo link.
            </p>
          </div>
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="font-semibold text-white block mb-1">🖼️ Thumbnail Images:</span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Place in <code className="text-emerald-400 bg-black/40 px-1 py-0.5 rounded">public/thumbnails/</code> (e.g. <code className="text-white">/thumbnails/lesson1.jpg</code>) or use web image URLs.
            </p>
          </div>
        </div>
      </div>

      {/* Builder Form */}
      <form onSubmit={handleSaveModule} className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 text-xs shadow-2xl">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#16E0BD]" /> New Module Specifications
        </h2>

        <div>
          <label className="text-slate-300 font-semibold block mb-1">Target Teaching Course</label>
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
          >
            <option value="Generative AI & LLM Systems Professional">Generative AI & LLM Systems Professional</option>
            <option value="Deep Learning & Neural Architectures Lab">Deep Learning & Neural Architectures Lab</option>
            <option value="SOC Operations & Ethical Hacking Lab">SOC Operations & Ethical Hacking Lab</option>
            <option value="Cloud Native Kubernetes Architecture">Cloud Native Kubernetes Architecture</option>
          </select>
        </div>

        <div>
          <label className="text-slate-300 font-semibold block mb-1">Module / Lesson Title</label>
          <input
            required
            type="text"
            placeholder="e.g. Distributed Model Serving with vLLM & Triton Server"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              Video Lesson URL (or /videos/name.mp4 or YouTube link)
            </label>
            <div className="relative">
              <Video className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="/videos/lesson-1.mp4 or https://youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full pl-10 pr-3 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              Thumbnail / Poster Image URL (or /thumbnails/cover.jpg)
            </label>
            <div className="relative">
              <BookOpen className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="/thumbnails/lesson-1.jpg or /branding/dac-logo.png"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full pl-10 pr-3 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Estimated Duration (Minutes)</label>
            <input
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
            />
          </div>
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Module Level / Classification</label>
            <input
              type="text"
              defaultValue="Advanced Hands-on Laboratory"
              disabled
              className="w-full p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-400 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-slate-300 font-semibold block mb-1">
            Laboratory Assignment Repository & Submission Prompt
          </label>
          <textarea
            rows={3}
            placeholder="e.g. Clone the starter repository, implement the attention mask optimization, and submit pull request link."
            value={labPrompt}
            onChange={(e) => setLabPrompt(e.target.value)}
            className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-8 py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <Save className="w-4 h-4" /> Publish Module to LMS
          </button>
        </div>
      </form>

      {/* Published Modules List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#00C2FF]" />
          Published Modules in Digital Campus ({modules.length})
        </h2>

        <div className="space-y-3">
          {modules.map((mod) => (
            <div
              key={mod.id}
              className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs hover:border-slate-700 transition"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{mod.title}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[#00C2FF] text-[10px] font-mono">
                    {mod.durationMinutes} min
                  </span>
                </div>
                <div className="text-slate-400 text-[11px]">{mod.course}</div>
                <p className="text-slate-400 text-xs italic">{mod.labPrompt}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-500">{mod.date}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteModule(mod.id)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}