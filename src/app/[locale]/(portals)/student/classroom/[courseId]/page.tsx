'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { VideoPlayer } from '@/components/lms/VideoPlayer';
import { InLessonAITutor } from '@/components/ai/InLessonAITutor';
import { QuizEngine } from '@/components/lms/QuizEngine';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  Bookmark,
  MessageSquare,
  Send,
  ExternalLink,
  ArrowLeft,
  Circle,
  ClipboardCheck,
} from 'lucide-react';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface ClassroomModule {
  id: string;
  moduleNumber: number;
  title: string;
  durationWeeks: number;
}

interface ClassroomLesson {
  id: string;
  moduleId: string;
  lessonOrder: number;
  title: string;
  description: string | null;
  videoUrl: string | null;
  materialUrl: string | null;
  duration: string;
}

interface ClassroomComment {
  id: string;
  lessonId: string;
  content: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
}

interface ClassroomAssessment {
  id: string;
  title: string;
  type: string;
  instructions: string;
  maxScore: number;
  dueDate: string | null;
}

export default function ClassroomPage() {
  const params = useParams();
  const courseId = String(params?.courseId || '');
  const { locale } = useTranslation();
  const { user } = useAuth();

  const [courseTitle, setCourseTitle] = useState('Loading Course...');
  const [resolvedProgramId, setResolvedProgramId] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [modules, setModules] = useState<ClassroomModule[]>([]);
  const [lessons, setLessons] = useState<ClassroomLesson[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, { completed: boolean; bookmarked: boolean }>>({});
  const [comments, setComments] = useState<ClassroomComment[]>([]);
  const [assessments, setAssessments] = useState<ClassroomAssessment[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string>('');
  const [commentText, setCommentText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadClassroom = useCallback(async () => {
    if (!courseId || !user?.email) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/student/classroom/${encodeURIComponent(courseId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Failed to load classroom.');
        return;
      }

      setErrorMsg('');
      setResolvedProgramId(data.course?.id || courseId);
      setCourseTitle(data.course?.title || 'Course');
      setProgressPercent(data.enrollment?.progressPercent || 0);
      setModules(Array.isArray(data.modules) ? data.modules : []);
      const fetchedLessons: ClassroomLesson[] = Array.isArray(data.lessons) ? data.lessons : [];
      setLessons(fetchedLessons);
      if (fetchedLessons.length > 0) {
        setActiveLessonId((prev) => prev || fetchedLessons[0].id);
      }

      const map: Record<string, { completed: boolean; bookmarked: boolean }> = {};
      for (const p of Array.isArray(data.progress) ? data.progress : []) {
        map[p.lessonId] = { completed: p.completed, bookmarked: p.bookmarked };
      }
      setProgressMap(map);
      setComments(Array.isArray(data.comments) ? data.comments : []);
      setAssessments(Array.isArray(data.assessments) ? data.assessments : []);
    } finally {
      setLoading(false);
    }
  }, [courseId, user?.email]);

  useEffect(() => {
    loadClassroom();
  }, [loadClassroom]);

  const activeLesson = lessons.find((l) => l.id === activeLessonId) || lessons[0] || null;
  const activeState = activeLesson
    ? progressMap[activeLesson.id] || { completed: false, bookmarked: false }
    : { completed: false, bookmarked: false };

  const updateLessonState = async (
    lessonId: string,
    updates: { completed?: boolean; bookmarked?: boolean }
  ) => {
    if (!user?.email || !resolvedProgramId) return;
    const prev = progressMap[lessonId] || { completed: false, bookmarked: false };
    const next = {
      completed: updates.completed ?? prev.completed,
      bookmarked: updates.bookmarked ?? prev.bookmarked,
    };
    setProgressMap((m) => ({ ...m, [lessonId]: next }));
    const res = await fetch(`/api/student/classroom/${encodeURIComponent(resolvedProgramId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle_progress', lessonId, ...next }),
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.progressPercent === 'number') {
        setProgressPercent(data.progressPercent);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson || !commentText.trim() || !user || !resolvedProgramId) return;
    const res = await fetch(`/api/student/classroom/${encodeURIComponent(resolvedProgramId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_comment',
        lessonId: activeLesson.id,
        content: commentText.trim(),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setCommentText('');
      }
    }
  };

  if (loading && lessons.length === 0 && !errorMsg) {
    return <div className="p-12 text-center text-xs text-slate-400">Loading Digital Classroom...</div>;
  }

  if (errorMsg) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 rounded-2xl bg-slate-900 border border-rose-500/30 text-center space-y-4">
        <p className="text-sm font-bold text-rose-400">{errorMsg}</p>
        <Link
          href={`/${locale}/courses`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold text-xs"
        >
          Browse Courses & Enroll
        </Link>
      </div>
    );
  }

  const lessonComments = activeLesson
    ? comments.filter((c) => c.lessonId === activeLesson.id)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <Link
            href={`/${locale}/student/courses`}
            className="inline-flex items-center gap-1.5 text-xs text-[#00C2FF] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Courses
          </Link>
          <div className="flex items-center gap-2 text-xs text-[#00C2FF] font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" /> DITRI Digital Classroom Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{courseTitle}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Progress: {progressPercent}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <VideoPlayer
            title={activeLesson?.title || courseTitle}
            videoUrl={activeLesson?.videoUrl || ''}
            thumbnailUrl="/branding/dac-logo.png"
            duration={activeLesson?.duration || '45:00'}
          />

          {activeLesson && (
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">{activeLesson.title}</h2>
                  {activeLesson.description && (
                    <p className="text-slate-400 mt-1">{activeLesson.description}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateLessonState(activeLesson.id, { bookmarked: !activeState.bookmarked })
                    }
                    className={`px-3.5 py-2 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer transition ${
                      activeState.bookmarked
                        ? 'bg-amber-500/15 border-amber-400 text-amber-300'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {activeState.bookmarked ? 'Bookmarked' : 'Save / Bookmark'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLessonState(activeLesson.id, { completed: !activeState.completed })
                    }
                    className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition ${
                      activeState.completed
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                        : 'bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeState.completed ? 'Completed' : 'Mark Lesson Complete'}
                  </button>
                </div>
              </div>

              {activeLesson.materialUrl && (
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#16E0BD]" /> Additional Lesson Learning Materials
                  </span>
                  <Link
                    href={activeLesson.materialUrl.startsWith('/') ? `/${locale}${activeLesson.materialUrl}` : activeLesson.materialUrl}
                    target={activeLesson.materialUrl.startsWith('http') ? '_blank' : undefined}
                    className="text-[#00C2FF] font-bold hover:underline flex items-center gap-1"
                  >
                    Open Resource <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#00C2FF]" /> Lesson Discussion & Comments ({lessonComments.length})
            </h3>
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Ask a question or share a note with classmates..."
                className="flex-1 p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="px-4 py-2.5 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Post
              </button>
            </form>

            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {lessonComments.length === 0 ? (
                <p className="text-slate-400">No comments on this lesson yet. Start the discussion!</p>
              ) : (
                lessonComments.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-bold text-white">
                        {c.authorName}{' '}
                        <span className="text-[#16E0BD] font-normal">({c.authorRole})</span>
                      </span>
                      <span className="text-slate-500">{c.createdAt}</span>
                    </div>
                    <p className="text-slate-200">{c.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <QuizEngine />
        </div>

        <div className="space-y-6">
          <InLessonAITutor
            courseTitle={courseTitle}
            lessonTitle={activeLesson?.title || 'Course Overview'}
          />

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 text-xs">
            <h3 className="font-bold text-white text-sm">Course Curriculum & Lessons</h3>
            {modules.length === 0 ? (
              <p className="text-slate-400">No modules added yet.</p>
            ) : (
              <div className="space-y-4">
                {modules.map((mod) => {
                  const modLessons = lessons.filter((l) => l.moduleId === mod.id);
                  return (
                    <div key={mod.id} className="space-y-2">
                      <div className="font-bold text-[#00C2FF]">
                        Module {mod.moduleNumber}: {mod.title}
                      </div>
                      <div className="space-y-1.5 pl-2 border-l border-slate-800">
                        {modLessons.length === 0 ? (
                          <div className="text-slate-500 italic">No lessons yet</div>
                        ) : (
                          modLessons.map((l) => {
                            const state = progressMap[l.id];
                            const isSelected = activeLesson?.id === l.id;
                            return (
                              <button
                                key={l.id}
                                type="button"
                                onClick={() => setActiveLessonId(l.id)}
                                className={`w-full text-left p-2 rounded-lg flex items-center justify-between gap-2 transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#00C2FF]/15 text-white border border-[#00C2FF]/40'
                                    : 'text-slate-300 hover:bg-slate-800/70'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  {state?.completed ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                  ) : (
                                    <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                                  )}
                                  <span className="truncate">{l.title}</span>
                                </span>
                                {state?.bookmarked && (
                                  <Bookmark className="w-3 h-3 text-amber-400 shrink-0" />
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#E5A93C]" /> Exams & Assignments
              </h3>
              <Link href={`/${locale}/student/assessments`} className="text-[#00C2FF] hover:underline">
                Open All →
              </Link>
            </div>
            {assessments.length === 0 ? (
              <p className="text-slate-400">No published assessments yet.</p>
            ) : (
              assessments.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/70 space-y-1">
                  <div className="text-[10px] font-bold text-[#00C2FF]">{a.type}</div>
                  <div className="font-bold text-white">{a.title}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
