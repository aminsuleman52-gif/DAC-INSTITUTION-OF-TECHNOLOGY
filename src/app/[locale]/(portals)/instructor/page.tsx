'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BookOpen,
  CheckSquare,
  Users,
  Plus,
  Sparkles,
  FileCode,
  CheckCircle2,
  X,
  ExternalLink,
  MessageSquare,
  Award,
  Save,
  ClipboardCheck,
  BarChart3,
  Edit3,
  Globe,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';
import { SCHOOLS_CATALOG } from '@/lib/constants';

interface TeachingCourseView {
  id: string;
  slug: string;
  title: string;
  description: string;
  schoolId: string;
  school: string;
  category: string;
  thumbnailUrl: string;
  level: string;
  duration: string;
  priceUSD: number;
  priceETB: number;
  mode: string;
  status: 'Draft' | 'Published' | 'Archived';
  studentsCount: number;
  modulesCount: number;
  lessonsCount: number;
  completionRate: string;
}

interface AssessmentRowView {
  id: string;
  programId: string;
  courseTitle: string;
  title: string;
  type: 'Midterm Exam' | 'Final Exam' | 'Assignment';
  instructions: string;
  maxScore: number;
  dueDate: string | null;
  status: 'Draft' | 'Published';
  submissionsCount: number;
}

interface SubmissionRowView {
  id: string;
  student: string;
  course: string;
  assignment: string;
  submittedAt: string;
  repoUrl?: string;
  answerText?: string;
  status: 'Pending' | 'Graded';
  score?: number | null;
  feedback?: string | null;
}

function InstructorDashboardContent() {
  const { locale, t } = useTranslation();
  const { user } = useAuth();
  const searchParams = useSearchParams();

  const [activeSection, setActiveSection] = useState<'courses' | 'assessments' | 'submissions' | 'reports'>('courses');
  const [courses, setCourses] = useState<TeachingCourseView[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRowView[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRowView[]>([]);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Course Modal
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSchoolId, setNewSchoolId] = useState('sch-ai');
  const [newCategory, setNewCategory] = useState('Artificial Intelligence');
  const [newThumbnailUrl, setNewThumbnailUrl] = useState('/thumbnails/course-default.jpg');
  const [newPriceUSD, setNewPriceUSD] = useState('400');
  const [newPriceETB, setNewPriceETB] = useState('48000');
  const [newDuration, setNewDuration] = useState('16 Weeks');
  const [newDescription, setNewDescription] = useState('');

  // Create Assessment Modal
  const [isCreatingAssessment, setIsCreatingAssessment] = useState(false);
  const [assessCourseId, setAssessCourseId] = useState('');
  const [assessTitle, setAssessTitle] = useState('');
  const [assessType, setAssessType] = useState<'Midterm Exam' | 'Final Exam' | 'Assignment'>('Midterm Exam');
  const [assessInstructions, setAssessInstructions] = useState('');
  const [assessMaxScore, setAssessMaxScore] = useState('100');
  const [assessDueDate, setAssessDueDate] = useState('');
  const [assessStatus, setAssessStatus] = useState<'Draft' | 'Published'>('Published');

  // Grading Modal
  const [gradingSubmission, setGradingSubmission] = useState<SubmissionRowView | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(95);
  const [gradeFeedback, setGradeFeedback] = useState<string>('');

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  useEffect(() => {
    const sec = searchParams?.get('section');
    if (sec === 'courses' || sec === 'assessments' || sec === 'submissions' || sec === 'reports') {
      setActiveSection(sec);
    }
  }, [searchParams]);

  const loadAll = useCallback(async () => {
    try {
      const [coursesRes, subsRes, assessRes] = await Promise.all([
        fetch('/api/instructor/courses', { cache: 'no-store' }),
        fetch('/api/instructor/submissions', { cache: 'no-store' }),
        fetch('/api/assessments', { cache: 'no-store' }),
      ]);

      if (coursesRes.ok) {
        const cData = await coursesRes.json();
        const mappedCourses: TeachingCourseView[] = Array.isArray(cData?.courses) ? cData.courses : [];
        setCourses(mappedCourses);
        if (mappedCourses.length > 0) {
          setAssessCourseId((prev) => prev || mappedCourses[0].id);
        }
      }
      if (subsRes.ok) {
        const sData = await subsRes.json();
        setSubmissions(Array.isArray(sData?.submissions) ? sData.submissions : []);
      }
      if (assessRes.ok) {
        const aData = await assessRes.json();
        setAssessments(Array.isArray(aData?.assessments) ? aData.assessments : []);
      }
    } catch (err) {
      console.error('Instructor load error:', err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCourse = async (targetStatus: 'Draft' | 'Published') => {
    if (!newTitle.trim() || !newDescription.trim()) {
      showNotice('error', 'Please enter both a course title and description.');
      return;
    }

    const res = await fetch('/api/instructor/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle.trim(),
        description: newDescription.trim(),
        schoolId: newSchoolId,
        category: newCategory.trim(),
        thumbnailUrl: newThumbnailUrl.trim() || '/thumbnails/course-default.jpg',
        level: 'Professional',
        duration: newDuration.trim(),
        priceUSD: Number(newPriceUSD) || 0,
        priceETB: Number(newPriceETB) || 0,
        mode: 'Hybrid',
        status: targetStatus,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      showNotice('error', errData?.error || 'Failed to create course.');
      return;
    }

    setIsCreatingCourse(false);
    setNewTitle('');
    setNewDescription('');
    showNotice('success', `Course ${targetStatus === 'Published' ? 'published' : 'saved as draft'}!`);
    loadAll();
  };

  const handleToggleCourseStatus = async (c: TeachingCourseView) => {
    const nextStatus = c.status === 'Published' ? 'Draft' : 'Published';
    const res = await fetch('/api/instructor/courses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: c.id, status: nextStatus }),
    });
    if (res.ok) {
      showNotice('success', `Course "${c.title}" is now ${nextStatus}.`);
      loadAll();
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessCourseId || !assessTitle.trim() || !assessInstructions.trim()) {
      showNotice('error', 'Course, title, and instructions are required.');
      return;
    }
    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        programId: assessCourseId,
        title: assessTitle.trim(),
        type: assessType,
        instructions: assessInstructions.trim(),
        maxScore: Number(assessMaxScore) || 100,
        dueDate: assessDueDate || null,
        status: assessStatus,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      showNotice('error', errData?.error || 'Failed to create assessment.');
      return;
    }

    setIsCreatingAssessment(false);
    setAssessTitle('');
    setAssessInstructions('');
    showNotice('success', `${assessType} created successfully!`);
    loadAll();
  };

  const handleDeleteAssessment = async (id: string) => {
    const res = await fetch(`/api/assessments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      showNotice('success', 'Assessment deleted.');
      loadAll();
    }
  };

  const handleOpenGradeModal = (sub: SubmissionRowView) => {
    setGradingSubmission(sub);
    setGradeScore(sub.score ?? 95);
    setGradeFeedback(
      sub.feedback || 'Excellent architecture, clean implementation, and well-tested solution.'
    );
  };

  const handleSubmitGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;
    const res = await fetch('/api/instructor/submissions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: gradingSubmission.id,
        score: Number(gradeScore),
        feedback: gradeFeedback,
      }),
    });
    if (!res.ok) {
      showNotice('error', 'Failed to save grade.');
      return;
    }
    setGradingSubmission(null);
    showNotice('success', 'Student grade and feedback saved!');
    loadAll();
  };

  const pendingSubmissionsCount = submissions.filter((s) => s.status === 'Pending').length;
  const totalStudentsTaught = courses.reduce((acc, c) => acc + (c.studentsCount || 0), 0);

  return (
    <div className="space-y-8">
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col lg:flex-row justify-between lg:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> {t('instructor.portalTitle', 'Faculty & Research Fellow Portal')}
          </div>
          <h1 className="text-3xl font-black text-white">
            {t('instructor.welcome', 'Welcome')}, <span className="text-[#16E0BD]">{user?.name || 'Instructor'}</span>!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {user?.email} • Manage courses, lessons, midterm/final exams, assignments, and student grading.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setIsCreatingAssessment(true)}
            className="px-5 py-3 rounded-xl bg-slate-800 border border-slate-700 hover:border-[#00C2FF] text-white font-bold text-xs flex items-center gap-2 transition cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-[#E5A93C]" /> New Exam / Assignment
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingCourse(true)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> {t('instructor.createCourse', 'Create New Course')}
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

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5">
          <div className="p-3 bg-[#00C2FF]/10 text-[#00C2FF] rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{courses.length}</div>
            <div className="text-xs text-slate-400">Created Courses</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5">
          <div className="p-3 bg-[#E5A93C]/10 text-[#E5A93C] rounded-2xl">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{assessments.length}</div>
            <div className="text-xs text-slate-400">Exams & Assignments</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-400">{pendingSubmissionsCount}</div>
            <div className="text-xs text-slate-400">Pending Submissions</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5">
          <div className="p-3 bg-[#16E0BD]/10 text-[#16E0BD] rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{totalStudentsTaught}</div>
            <div className="text-xs text-slate-400">Enrolled Students</div>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        {[
          { id: 'courses', label: t('instructor.coursesTab', 'Courses & Content'), icon: BookOpen },
          { id: 'assessments', label: t('instructor.assessmentsTab', 'Exams & Assignments'), icon: ClipboardCheck },
          { id: 'submissions', label: t('instructor.submissionsTab', 'Submissions & Grading'), icon: FileCode },
          { id: 'reports', label: t('instructor.reportsTab', 'Performance & Reports'), icon: BarChart3 },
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

      {activeSection === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((c) => (
            <div
              key={c.id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-[#00C2FF]/50 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#00C2FF] uppercase tracking-wider truncate">
                    {c.school}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCourseStatus(c)}
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border cursor-pointer ${
                      c.status === 'Published'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    {c.status}
                  </button>
                </div>
                <h3 className="text-base font-bold text-white leading-snug">{c.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>
                <div className="flex flex-wrap gap-2 text-[11px] text-slate-400 pt-1">
                  <span>{c.modulesCount} Topics</span>
                  <span>•</span>
                  <span>{c.lessonsCount} Lessons</span>
                  <span>•</span>
                  <span>{c.studentsCount} Students</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">
                  {c.priceETB.toLocaleString()} ETB / ${c.priceUSD}
                </span>
                <Link
                  href={`/${locale}/instructor/courses/${c.id}`}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Manage Content
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSection === 'assessments' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white">
              Midterm Exams, Final Exams & Assignments ({assessments.length})
            </h2>
            <button
              type="button"
              onClick={() => setIsCreatingAssessment(true)}
              className="px-4 py-2 rounded-xl bg-[#00C2FF] text-[#0A2540] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Assessment
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map((a) => (
              <div
                key={a.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#00C2FF]/10 text-[#00C2FF] border border-[#00C2FF]/30 font-bold text-[10px]">
                    {a.type}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        a.status === 'Published'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {a.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAssessment(a.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-sm font-bold text-white">{a.title}</div>
                <div className="text-[11px] text-[#16E0BD]">{a.courseTitle}</div>
                <p className="text-slate-400">{a.instructions}</p>
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  <span>Max Score: {a.maxScore} pts • Submissions: {a.submissionsCount}</span>
                  {a.dueDate && <span>Due: {new Date(a.dueDate).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'submissions' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white">
            Student Submissions & Evaluation ({submissions.length})
          </h2>
          {submissions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
              No student submissions yet.
            </div>
          ) : (
            <div className="space-y-3">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white text-sm">{sub.student}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-[#00C2FF] font-semibold">{sub.course}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          sub.status === 'Graded'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {sub.status} {sub.score !== null && sub.score !== undefined ? `(${sub.score}%)` : ''}
                      </span>
                    </div>
                    <div className="text-slate-300 font-medium">{sub.assignment}</div>
                    {sub.answerText && (
                      <div className="p-2.5 rounded-xl bg-slate-800/70 text-slate-300 max-w-2xl">
                        {sub.answerText}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                      <span>Submitted: {sub.submittedAt}</span>
                      {sub.repoUrl && (
                        <a
                          href={sub.repoUrl.startsWith('http') ? sub.repoUrl : `https://${sub.repoUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#16E0BD] hover:underline flex items-center gap-1"
                        >
                          Repository <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenGradeModal(sub)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold shrink-0 cursor-pointer"
                  >
                    {sub.status === 'Graded' ? 'Update Grade' : 'Review & Grade'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSection === 'reports' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white">Course Enrollment & Completion Reports</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="py-3 pr-4">Course Title</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Enrolled Students</th>
                  <th className="py-3 pr-4">Avg. Completion</th>
                  <th className="py-3">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-semibold text-white">{c.title}</td>
                    <td className="py-3 pr-4">{c.status}</td>
                    <td className="py-3 pr-4">{c.studentsCount}</td>
                    <td className="py-3 pr-4 text-[#16E0BD] font-bold">{c.completionRate}</td>
                    <td className="py-3">{c.priceETB.toLocaleString()} ETB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE COURSE MODAL */}
      {isCreatingCourse && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#00C2FF]" /> Create New Course
              </h3>
              <button type="button" onClick={() => setIsCreatingCourse(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Course Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Applied LLM Engineering"
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Academic School</label>
                  <select
                    value={newSchoolId}
                    onChange={(e) => setNewSchoolId(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    {SCHOOLS_CATALOG.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Category / Topic</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Price (USD)</label>
                  <input
                    type="number"
                    value={newPriceUSD}
                    onChange={(e) => setNewPriceUSD(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Price (ETB)</label>
                  <input
                    type="number"
                    value={newPriceETB}
                    onChange={(e) => setNewPriceETB(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Duration</label>
                  <input
                    type="text"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Thumbnail URL</label>
                <input
                  type="text"
                  value={newThumbnailUrl}
                  onChange={(e) => setNewThumbnailUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleCreateCourse('Draft')}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleCreateCourse('Published')}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" /> Publish Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE ASSESSMENT MODAL */}
      {isCreatingAssessment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAssessment}
            className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-[#E5A93C]" /> Create Exam or Assignment
              </h3>
              <button type="button" onClick={() => setIsCreatingAssessment(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Course</label>
                <select
                  required
                  value={assessCourseId}
                  onChange={(e) => setAssessCourseId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Type</label>
                  <select
                    value={assessType}
                    onChange={(e) => setAssessType(e.target.value as typeof assessType)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="Midterm Exam">Midterm Exam</option>
                    <option value="Final Exam">Final Exam</option>
                    <option value="Assignment">Assignment</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Status</label>
                  <select
                    value={assessStatus}
                    onChange={(e) => setAssessStatus(e.target.value as 'Draft' | 'Published')}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Title</label>
                <input
                  required
                  type="text"
                  value={assessTitle}
                  onChange={(e) => setAssessTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Max Score</label>
                  <input
                    type="number"
                    value={assessMaxScore}
                    onChange={(e) => setAssessMaxScore(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Deadline</label>
                  <input
                    type="datetime-local"
                    value={assessDueDate}
                    onChange={(e) => setAssessDueDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Instructions & Questions</label>
                <textarea
                  required
                  rows={4}
                  value={assessInstructions}
                  onChange={(e) => setAssessInstructions(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold cursor-pointer"
            >
              Save & Publish Assessment
            </button>
          </form>
        </div>
      )}

      {/* GRADE SUBMISSION MODAL */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitGrade}
            className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 text-xs"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#16E0BD]" /> Grade Student Submission
              </h3>
              <button type="button" onClick={() => setGradingSubmission(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-slate-300">
              <div><strong>Student:</strong> {gradingSubmission.student}</div>
              <div><strong>Assessment:</strong> {gradingSubmission.assignment}</div>
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Score (0 - 100)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={gradeScore}
                onChange={(e) => setGradeScore(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Feedback</label>
              <textarea
                rows={4}
                value={gradeFeedback}
                onChange={(e) => setGradeFeedback(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" /> Save Grade & Feedback
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function InstructorDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-slate-400">Loading instructor portal...</div>}>
      <InstructorDashboardContent />
    </Suspense>
  );
}
