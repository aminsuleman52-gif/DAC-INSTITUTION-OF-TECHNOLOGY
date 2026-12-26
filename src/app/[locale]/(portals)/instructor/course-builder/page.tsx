'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  Video,
  BookOpen,
  CheckCircle2,
  Trash2,
  Save,
  ArrowLeft,
  Sparkles,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface InstructorCourse {
  id: string;
  title: string;
  school: string;
  status: string;
}

interface CourseModule {
  id: string;
  moduleNumber: number;
  title: string;
  durationWeeks: number;
}

interface CourseLesson {
  id: string;
  moduleId: string;
  lessonOrder: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
  materialUrl: string | null;
  duration: string;
}

export default function CourseBuilderPage() {
  const { locale } = useTranslation();

  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [lessons, setLessons] = useState<CourseLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleWeeks, setNewModuleWeeks] = useState('2');

  const [moduleId, setModuleId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [materialUrl, setMaterialUrl] = useState('');
  const [duration, setDuration] = useState('35:00');
  const [description, setDescription] = useState('');

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/instructor/courses', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const list: InstructorCourse[] = Array.isArray(data?.courses) ? data.courses : [];
      setCourses(list);
      if (list.length > 0) {
        setSelectedCourseId((prev) => prev || list[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCourseContent = useCallback(async (courseId: string) => {
    if (!courseId) return;
    const res = await fetch(`/api/courses/${encodeURIComponent(courseId)}/content`, {
      cache: 'no-store',
    });
    if (!res.ok) return;
    const data = await res.json();
    const mods: CourseModule[] = Array.isArray(data?.modules) ? data.modules : [];
    setModules(mods);
    setModuleId((prev) => (mods.some((m) => m.id === prev) ? prev : mods[0]?.id || ''));
    setLessons(Array.isArray(data?.lessons) ? data.lessons : []);
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseContent(selectedCourseId);
    }
  }, [selectedCourseId, loadCourseContent]);

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !newModuleTitle.trim()) return;
    const res = await fetch(`/api/courses/${encodeURIComponent(selectedCourseId)}/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_module',
        title: newModuleTitle.trim(),
        durationWeeks: Number(newModuleWeeks) || 2,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showNotice('error', err?.error || 'Failed to add topic module.');
      return;
    }
    setNewModuleTitle('');
    showNotice('success', 'Topic module added to PostgreSQL curriculum.');
    loadCourseContent(selectedCourseId);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !moduleId || !lessonTitle.trim()) {
      showNotice('error', 'Select a course, topic module, and enter a lesson title.');
      return;
    }

    const res = await fetch(`/api/courses/${encodeURIComponent(selectedCourseId)}/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_lesson',
        moduleId,
        title: lessonTitle.trim(),
        description: description.trim(),
        videoUrl: videoUrl.trim(),
        materialUrl: materialUrl.trim(),
        duration: duration.trim() || '30:00',
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showNotice('error', err?.error || 'Failed to publish lesson.');
      return;
    }

    setLessonTitle('');
    setVideoUrl('');
    setMaterialUrl('');
    setDescription('');
    showNotice('success', 'Lesson published to PostgreSQL Digital Campus LMS!');
    loadCourseContent(selectedCourseId);
  };

  const handleDeleteLesson = async (id: string) => {
    if (!selectedCourseId) return;
    const res = await fetch(
      `/api/courses/${encodeURIComponent(selectedCourseId)}/content?type=lesson&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      showNotice('success', 'Lesson removed.');
      loadCourseContent(selectedCourseId);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/${locale}/instructor`}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Studio Overview
        </Link>
        {selectedCourseId && (
          <Link
            href={`/${locale}/instructor/courses/${selectedCourseId}`}
            className="px-3.5 py-1.5 rounded-xl bg-[#00C2FF]/15 border border-[#00C2FF]/30 text-[#00C2FF] text-xs font-bold hover:bg-[#00C2FF]/25 transition"
          >
            Open Full Course Studio
          </Link>
        )}
      </div>

      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <PlusCircle className="w-8 h-8 text-[#00C2FF]" />
          <span>Curriculum &amp; Module Builder</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Publish topic modules and video lessons directly to PostgreSQL for your assigned courses.
        </p>
      </div>

      {notice && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-xs ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          Loading instructor courses...
        </div>
      ) : courses.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
          No courses assigned yet. Create a course from the Studio Overview first.
        </div>
      ) : (
        <>
          <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 text-xs">
            <label className="text-slate-300 font-semibold block">Target Teaching Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.status})
                </option>
              ))}
            </select>

            <form onSubmit={handleAddModule} className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="New Topic / Module Title"
                className="sm:col-span-2 p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
              />
              <input
                type="number"
                min={1}
                value={newModuleWeeks}
                onChange={(e) => setNewModuleWeeks(e.target.value)}
                placeholder="Weeks"
                className="p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#16E0BD] text-[#16E0BD] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" /> Add Topic
              </button>
            </form>
          </div>

          <form onSubmit={handleSaveLesson} className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4 text-xs shadow-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#16E0BD]" /> Add Lesson to Topic
            </h2>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Topic Module</label>
              <select
                value={moduleId}
                onChange={(e) => setModuleId(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              >
                {modules.length === 0 ? (
                  <option value="">Create a topic module above first</option>
                ) : (
                  modules.map((m) => (
                    <option key={m.id} value={m.id}>
                      Module {m.moduleNumber}: {m.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Lesson Title</label>
              <input
                required
                type="text"
                placeholder="e.g. Distributed Model Serving with vLLM"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Video Lesson URL</label>
                <div className="relative">
                  <Video className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="/videos/lesson-1.mp4 or YouTube URL"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="w-full pl-10 pr-3 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Reading / Lab Material URL</label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="/digital-library or PDF link"
                    value={materialUrl}
                    onChange={(e) => setMaterialUrl(e.target.value)}
                    className="w-full pl-10 pr-3 p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Duration (MM:SS)</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Lesson Summary &amp; Lab Notes</label>
              <textarea
                rows={3}
                placeholder="Outline the lesson concepts and laboratory expectations..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!moduleId}
                className="px-8 py-3 bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> Publish Lesson to LMS
              </button>
            </div>
          </form>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#00C2FF]" />
              Published Lessons ({lessons.length})
            </h2>

            <div className="space-y-3">
              {lessons.length === 0 ? (
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-slate-400">
                  No lessons added to this course yet.
                </div>
              ) : (
                lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{lesson.title}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[#00C2FF] text-[10px] font-mono">
                          {lesson.duration}
                        </span>
                      </div>
                      {lesson.description && (
                        <p className="text-slate-400 text-xs">{lesson.description}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson.id)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition self-start sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
