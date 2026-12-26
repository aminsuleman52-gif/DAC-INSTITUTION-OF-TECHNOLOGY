'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  Layers,
  Video,
  FileText,
  ClipboardCheck,
  Plus,
  Trash2,
  Save,
  Eye,
  CheckCircle2,
  AlertCircle,
  Globe,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface StudioCourse {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string | null;
  thumbnailUrl: string | null;
  priceUSD: number;
  priceETB: number;
  duration: string;
  status: 'Draft' | 'Published' | 'Archived';
  school: string;
}

interface StudioModule {
  id: string;
  moduleNumber: number;
  title: string;
  durationWeeks: number;
}

interface StudioLesson {
  id: string;
  moduleId: string;
  lessonOrder: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
  materialUrl: string | null;
  duration: string;
}

interface StudioAssessment {
  id: string;
  title: string;
  type: 'Midterm Exam' | 'Final Exam' | 'Assignment';
  instructions: string;
  maxScore: number;
  dueDate: string | null;
  status: 'Draft' | 'Published';
}

export default function InstructorCourseStudioPage() {
  const params = useParams();
  const courseId = String(params?.courseId || '');
  const { locale } = useTranslation();

  const [course, setCourse] = useState<StudioCourse | null>(null);
  const [modules, setModules] = useState<StudioModule[]>([]);
  const [lessons, setLessons] = useState<StudioLesson[]>([]);
  const [assessments, setAssessments] = useState<StudioAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeSection, setActiveSection] = useState<'info' | 'topics' | 'lessons' | 'assessments'>('info');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [priceUSD, setPriceUSD] = useState('400');
  const [priceETB, setPriceETB] = useState('48000');
  const [duration, setDuration] = useState('16 Weeks');

  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newModuleWeeks, setNewModuleWeeks] = useState('2');

  const [lessonModuleId, setLessonModuleId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDescription, setLessonDescription] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonMaterialUrl, setLessonMaterialUrl] = useState('');
  const [lessonDuration, setLessonDuration] = useState('35:00');

  const [assessTitle, setAssessTitle] = useState('');
  const [assessType, setAssessType] = useState<'Midterm Exam' | 'Final Exam' | 'Assignment'>('Midterm Exam');
  const [assessInstructions, setAssessInstructions] = useState('');
  const [assessMaxScore, setAssessMaxScore] = useState('100');
  const [assessDueDate, setAssessDueDate] = useState('');
  const [assessStatus, setAssessStatus] = useState<'Draft' | 'Published'>('Published');

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadContent = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseId)}/content`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        setCourse(null);
        return;
      }
      const data = await res.json();
      const found: StudioCourse | null = data?.course || null;
      if (!found) {
        setCourse(null);
        return;
      }
      setCourse(found);
      setTitle(found.title);
      setDescription(found.description);
      setCategory(found.category || found.school || '');
      setThumbnailUrl(found.thumbnailUrl || '/thumbnails/course-default.jpg');
      setPriceUSD(String(found.priceUSD));
      setPriceETB(String(found.priceETB));
      setDuration(found.duration);

      const mods: StudioModule[] = Array.isArray(data.modules) ? data.modules : [];
      setModules(mods);
      if (mods.length > 0) {
        setLessonModuleId((prev) => prev || mods[0].id);
      }
      setLessons(Array.isArray(data.lessons) ? data.lessons : []);
      setAssessments(Array.isArray(data.assessments) ? data.assessments : []);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleSaveCourseInfo = async (targetStatus?: 'Draft' | 'Published') => {
    if (!course) return;
    if (!title.trim() || !description.trim()) {
      showNotice('error', 'Course title and description are required.');
      return;
    }

    const res = await fetch('/api/instructor/courses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: course.id,
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        priceUSD: Number(priceUSD) || 0,
        priceETB: Number(priceETB) || 0,
        duration: duration.trim(),
        status: targetStatus || course.status,
      }),
    });

    if (!res.ok) {
      showNotice('error', 'Failed to update course details.');
      return;
    }

    showNotice(
      'success',
      targetStatus === 'Published'
        ? 'Course published to the marketplace!'
        : targetStatus === 'Draft'
        ? 'Course saved as draft.'
        : 'Course details updated!'
    );
    loadContent();
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !newModuleTitle.trim()) return;
    const res = await fetch(`/api/courses/${encodeURIComponent(course.id)}/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_module',
        title: newModuleTitle.trim(),
        durationWeeks: Number(newModuleWeeks) || 2,
      }),
    });
    if (res.ok) {
      setNewModuleTitle('');
      showNotice('success', 'Topic module added!');
      loadContent();
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !lessonModuleId || !lessonTitle.trim()) {
      showNotice('error', 'Select a topic and enter a lesson title.');
      return;
    }
    const res = await fetch(`/api/courses/${encodeURIComponent(course.id)}/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_lesson',
        moduleId: lessonModuleId,
        title: lessonTitle.trim(),
        description: lessonDescription.trim(),
        videoUrl: lessonVideoUrl.trim(),
        materialUrl: lessonMaterialUrl.trim(),
        duration: lessonDuration.trim() || '30:00',
      }),
    });
    if (res.ok) {
      setLessonTitle('');
      setLessonDescription('');
      setLessonVideoUrl('');
      setLessonMaterialUrl('');
      showNotice('success', 'Lesson added to topic!');
      loadContent();
    }
  };

  const handleDeleteContent = async (type: 'module' | 'lesson', id: string) => {
    if (!course) return;
    const res = await fetch(
      `/api/courses/${encodeURIComponent(course.id)}/content?type=${type}&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (res.ok) {
      showNotice('success', `${type === 'module' ? 'Topic' : 'Lesson'} deleted.`);
      loadContent();
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!course || !assessTitle.trim() || !assessInstructions.trim()) {
      showNotice('error', 'Assessment title and instructions are required.');
      return;
    }
    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        programId: course.id,
        title: assessTitle.trim(),
        type: assessType,
        instructions: assessInstructions.trim(),
        maxScore: Number(assessMaxScore) || 100,
        dueDate: assessDueDate || null,
        status: assessStatus,
      }),
    });
    if (res.ok) {
      setAssessTitle('');
      setAssessInstructions('');
      showNotice('success', `${assessType} saved!`);
      loadContent();
    }
  };

  const handleToggleAssessmentStatus = async (item: StudioAssessment) => {
    const nextStatus = item.status === 'Published' ? 'Draft' : 'Published';
    const res = await fetch('/api/assessments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    if (res.ok) {
      showNotice('success', `Assessment set to ${nextStatus}.`);
      loadContent();
    }
  };

  if (loading && !course) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">
        Loading Instructor Course Content Studio...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="p-12 text-center space-y-4">
        <p className="text-sm text-rose-400">Course not found.</p>
        <Link href={`/${locale}/instructor`} className="text-xs text-[#00C2FF] underline">
          Back to Instructor Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            href={`/${locale}/instructor`}
            className="inline-flex items-center gap-1.5 text-xs text-[#00C2FF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Instructor Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-white">{course.title}</h1>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                course.status === 'Published'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {course.status}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {course.school} • {modules.length} Topics • {lessons.length} Lessons • {assessments.length} Assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/${locale}/courses/${course.slug}`}
            className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:border-[#00C2FF] text-xs font-semibold flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </Link>
          <button
            type="button"
            onClick={() => handleSaveCourseInfo('Draft')}
            className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 hover:border-amber-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSaveCourseInfo('Published')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" /> Publish Course
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            notice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'info', label: '1. Course Information', icon: BookOpen },
          { id: 'topics', label: '2. Topics & Modules', icon: Layers },
          { id: 'lessons', label: '3. Lessons, Videos & Materials', icon: Video },
          { id: 'assessments', label: '4. Exams & Assignments', icon: ClipboardCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as typeof activeSection)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition cursor-pointer ${
                active
                  ? 'bg-[#00C2FF] text-[#0A2540] border-[#00C2FF]'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeSection === 'info' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 text-xs">
          <h2 className="text-base font-bold text-white">Course Metadata & Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Course Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Category / Topic</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Thumbnail Image URL</label>
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Price (USD)</label>
              <input
                type="number"
                value={priceUSD}
                onChange={(e) => setPriceUSD(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Price (ETB)</label>
              <input
                type="number"
                value={priceETB}
                onChange={(e) => setPriceETB(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1.5">Course Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => handleSaveCourseInfo()}
            className="px-6 py-3 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      )}

      {activeSection === 'topics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={handleAddModule}
            className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 self-start"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#00C2FF]" /> Add Course Topic / Module
            </h2>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Topic Title</label>
              <input
                required
                type="text"
                value={newModuleTitle}
                onChange={(e) => setNewModuleTitle(e.target.value)}
                placeholder="e.g. Module 3: Agentic RAG Pipelines"
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Duration (Weeks)</label>
              <input
                type="number"
                min={1}
                value={newModuleWeeks}
                onChange={(e) => setNewModuleWeeks(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer"
            >
              Add Topic Module
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-white">Curriculum Topics ({modules.length})</h2>
            {modules.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-[10px] font-bold text-[#00C2FF] uppercase">
                    Topic {m.moduleNumber} • {m.durationWeeks} Weeks
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">{m.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContent('module', m.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={handleAddLesson}
            className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 self-start"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-[#16E0BD]" /> Add Lesson & Video
            </h2>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Parent Topic / Module</label>
              <select
                required
                value={lessonModuleId}
                onChange={(e) => setLessonModuleId(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              >
                <option value="">Select Topic...</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {m.moduleNumber}: {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Lesson Title</label>
              <input
                required
                type="text"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Video URL (YouTube, Vimeo, or MP4)</label>
              <input
                type="text"
                value={lessonVideoUrl}
                onChange={(e) => setLessonVideoUrl(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Additional Learning Material URL</label>
              <input
                type="text"
                value={lessonMaterialUrl}
                onChange={(e) => setLessonMaterialUrl(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Duration</label>
              <input
                type="text"
                value={lessonDuration}
                onChange={(e) => setLessonDuration(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Lesson Description</label>
              <textarea
                rows={3}
                value={lessonDescription}
                onChange={(e) => setLessonDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer"
            >
              Save Lesson
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-white">Published Lessons ({lessons.length})</h2>
            {lessons.map((l) => (
              <div
                key={l.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white">{l.title}</div>
                  {l.description && <p className="text-slate-400">{l.description}</p>}
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-400 pt-1">
                    <span>Duration: {l.duration}</span>
                    {l.videoUrl && <span className="text-[#00C2FF]">• Video attached</span>}
                    {l.materialUrl && (
                      <span className="text-[#16E0BD] flex items-center gap-1">
                        <FileText className="w-3 h-3" /> Material attached
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContent('lesson', l.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'assessments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={handleCreateAssessment}
            className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 self-start"
          >
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#E5A93C]" /> Create Exam or Assignment
            </h2>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Assessment Type</label>
              <select
                value={assessType}
                onChange={(e) => setAssessType(e.target.value as typeof assessType)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              >
                <option value="Midterm Exam">Midterm Exam</option>
                <option value="Final Exam">Final Exam</option>
                <option value="Assignment">Assignment</option>
              </select>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Title</label>
              <input
                required
                type="text"
                value={assessTitle}
                onChange={(e) => setAssessTitle(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Max Score</label>
                <input
                  type="number"
                  value={assessMaxScore}
                  onChange={(e) => setAssessMaxScore(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1.5">Status</label>
                <select
                  value={assessStatus}
                  onChange={(e) => setAssessStatus(e.target.value as 'Draft' | 'Published')}
                  className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Deadline</label>
              <input
                type="datetime-local"
                value={assessDueDate}
                onChange={(e) => setAssessDueDate(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">Instructions & Submission Requirements</label>
              <textarea
                required
                rows={4}
                value={assessInstructions}
                onChange={(e) => setAssessInstructions(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer"
            >
              Save Examination / Assignment
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-white">Course Assessments ({assessments.length})</h2>
            {assessments.map((a) => (
              <div key={a.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30">
                    {a.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleAssessmentStatus(a)}
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border cursor-pointer ${
                      a.status === 'Published'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    {a.status} (Click to toggle)
                  </button>
                </div>
                <div className="text-sm font-bold text-white">{a.title}</div>
                <p className="text-slate-400">{a.instructions}</p>
                <div className="text-[11px] text-slate-500 pt-1">
                  Max Score: {a.maxScore} pts
                  {a.dueDate ? ` • Due: ${new Date(a.dueDate).toLocaleDateString()}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
