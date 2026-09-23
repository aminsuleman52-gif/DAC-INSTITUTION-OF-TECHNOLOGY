'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  CheckSquare,
  Users,
  Plus,
  ArrowRight,
  Sparkles,
  FileCode,
  CheckCircle2,
  X,
  ExternalLink,
  MessageSquare,
  Award,
  Layers,
  Save,
  Check,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useTranslation } from '@/lib/i18n';
import { useAuth } from '@/lib/authContext';

interface PendingSubmission {
  id: string;
  student: string;
  course: string;
  assignment: string;
  submittedAt: string;
  repoUrl: string;
  status: 'Pending' | 'Graded';
  score?: number;
  feedback?: string;
}

interface TeachingCourse {
  id: string;
  title: string;
  school: string;
  studentsCount: number;
  completionRate: string;
  cohort: string;
}

const INITIAL_SUBMISSIONS: PendingSubmission[] = [
  {
    id: 'sub-1',
    student: 'Murad Sufiyan Muhammed',
    course: 'Generative AI & LLM Systems',
    assignment: 'Lab 3: LoRA Fine-Tuning & Quantization Pipeline',
    submittedAt: 'Today at 09:40 AM',
    repoUrl: 'github.com/murad-sufiyan/lora-quant-ditri',
    status: 'Pending',
  },
  {
    id: 'sub-2',
    student: 'Liya Kassa',
    course: 'SOC Operations & Ethical Hacking',
    assignment: 'Lab 2: Wireshark Packet Forensics & Triage',
    submittedAt: 'Yesterday at 04:15 PM',
    repoUrl: 'github.com/liya-kassa/forensics-lab-ditri',
    status: 'Pending',
  },
  {
    id: 'sub-3',
    student: 'Dawit Kebede',
    course: 'Generative AI & LLM Systems',
    assignment: 'Lab 2: Custom Multi-Agent Tool Calling with LangGraph',
    submittedAt: 'Sep 20, 2026',
    repoUrl: 'github.com/dawit-kebede/langgraph-agent-dac',
    status: 'Pending',
  },
];

const INITIAL_COURSES: TeachingCourse[] = [
  {
    id: 'ai-01',
    title: 'Generative AI & LLM Systems Professional',
    school: 'School of Artificial Intelligence & Data Systems',
    studentsCount: 142,
    completionRate: '78%',
    cohort: 'Active Cohort',
  },
  {
    id: 'ai-02',
    title: 'Deep Learning & Neural Architectures Lab',
    school: 'School of Artificial Intelligence & Data Systems',
    studentsCount: 98,
    completionRate: '86%',
    cohort: 'Active Cohort',
  },
  {
    id: 'cyber-01',
    title: 'SOC Operations & Ethical Hacking Lab',
    school: 'School of Cybersecurity & Intelligence Defense',
    studentsCount: 110,
    completionRate: '72%',
    cohort: 'Active Cohort',
  },
];

export default function InstructorDashboardPage() {
  const { locale } = useTranslation();
  const { user } = useAuth();

  const [submissions, setSubmissions] = useState<PendingSubmission[]>(INITIAL_SUBMISSIONS);
  const [courses, setCourses] = useState<TeachingCourse[]>(INITIAL_COURSES);

  // Modals state
  const [gradingSubmission, setGradingSubmission] = useState<PendingSubmission | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(95);
  const [gradeFeedback, setGradeFeedback] = useState<string>('Excellent architecture implementation, clean git commits, and solid test coverage.');
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // New course form state
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseSchool, setNewCourseSchool] = useState('School of Artificial Intelligence & Data Systems');
  const [newCourseStudents, setNewCourseStudents] = useState('45');
  const [newCourseCohort, setNewCourseCohort] = useState('Fall 2026 Fast-Track');

  // Load persistence
  useEffect(() => {
    try {
      const savedSubs = localStorage.getItem('dac_instructor_submissions');
      if (savedSubs) {
        setSubmissions(JSON.parse(savedSubs));
      }
      const savedCourses = localStorage.getItem('dac_instructor_courses');
      if (savedCourses) {
        setCourses(JSON.parse(savedCourses));
      }
    } catch (e) {
      console.error('Failed to load instructor storage', e);
    }
  }, []);

  // Save to persistence
  const saveSubmissions = (newSubs: PendingSubmission[]) => {
    setSubmissions(newSubs);
    try {
      localStorage.setItem('dac_instructor_submissions', JSON.stringify(newSubs));
    } catch (e) {
      console.error(e);
    }
  };

  const saveCourses = (newCourses: TeachingCourse[]) => {
    setCourses(newCourses);
    try {
      localStorage.setItem('dac_instructor_courses', JSON.stringify(newCourses));
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenGradeModal = (sub: PendingSubmission) => {
    setGradingSubmission(sub);
    setGradeScore(sub.score || 95);
    setGradeFeedback(sub.feedback || 'Excellent code architecture, clean git commits, and all unit tests passed.');
  };

  const handleSubmitGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    const updated = submissions.map((s) =>
      s.id === gradingSubmission.id
        ? {
            ...s,
            status: 'Graded' as const,
            score: Number(gradeScore),
            feedback: gradeFeedback,
          }
        : s
    );

    saveSubmissions(updated);
    setGradingSubmission(null);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;

    const newCourse: TeachingCourse = {
      id: `course-${Date.now()}`,
      title: newCourseTitle.trim(),
      school: newCourseSchool,
      studentsCount: parseInt(newCourseStudents) || 35,
      completionRate: '0%',
      cohort: newCourseCohort,
    };

    const updated = [...courses, newCourse];
    saveCourses(updated);
    setNewCourseTitle('');
    setIsCreatingCourse(false);
  };

  const pendingSubmissionsCount = submissions.filter((s) => s.status === 'Pending').length;
  const totalStudentsTaught = courses.reduce((acc, c) => acc + c.studentsCount, 0);

  return (
    <div className="space-y-8">
      {/* Instructor Welcome Header */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#0A2540] via-slate-900 to-[#061322] border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16E0BD]/10 text-[#16E0BD] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Faculty & Research Fellow Portal
          </div>
          <h1 className="text-3xl font-black text-white">
            Welcome, <span className="text-[#16E0BD]">{user?.name || 'Faculty Member'}</span>!
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Authorized Institutional Faculty Fellow • Faculty Chair of Artificial Intelligence
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreatingCourse(true)}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold text-xs flex items-center gap-2 shadow-lg shadow-[#00C2FF]/20 hover:scale-105 active:scale-95 transition self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Course Module
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5 shadow-xl">
          <div className="p-3 bg-[#00C2FF]/10 text-[#00C2FF] rounded-2xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{courses.length}</div>
            <div className="text-xs text-slate-400">Assigned Cohorts</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5 shadow-xl">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-400">
              {pendingSubmissionsCount}
            </div>
            <div className="text-xs text-slate-400">Pending Lab Submissions</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 bg-slate-900/90 border-slate-800 p-5 shadow-xl">
          <div className="p-3 bg-[#16E0BD]/10 text-[#16E0BD] rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{totalStudentsTaught}</div>
            <div className="text-xs text-slate-400">Active Students Taught</div>
          </div>
        </Card>
      </div>

      {/* Assigned Courses Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Your Teaching Courses</h2>
          <span className="text-xs text-slate-400">{courses.length} active programs</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {courses.map((course) => (
            <div
              key={course.id}
              className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-[#00C2FF]/60 hover:shadow-xl hover:shadow-[#00C2FF]/10 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-md bg-[#00C2FF]/10 text-[#00C2FF] font-mono text-[10px] font-bold">
                    {course.cohort}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {course.studentsCount} Students
                  </span>
                </div>
                <h3 className="text-base font-bold text-white leading-snug">{course.title}</h3>
                <p className="text-[11px] text-slate-400">{course.school}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-400">
                  Completion: <strong className="text-emerald-400">{course.completionRate}</strong>
                </span>
                <Link
                  href={`/${locale}/instructor/grading`}
                  className="text-[#00C2FF] hover:underline font-semibold flex items-center gap-1"
                >
                  Gradebook <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Lab Submissions to Grade */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Student Lab Assignments to Grade</h2>
            <p className="text-xs text-slate-400">Review student repository code, test results, and assign scores.</p>
          </div>
          <Link
            href={`/${locale}/instructor/grading`}
            className="text-xs text-[#00C2FF] hover:underline font-semibold flex items-center gap-1"
          >
            All Submissions <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/90 shadow-2xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-700/80">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Assignment & Lab</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4 font-bold text-white">{sub.student}</td>
                  <td className="py-3.5 px-4 text-[#00C2FF]">{sub.course}</td>
                  <td className="py-3.5 px-4 text-slate-300 flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>{sub.assignment}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 text-[11px] font-mono">{sub.submittedAt}</td>
                  <td className="py-3.5 px-4 text-center">
                    {sub.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => handleOpenGradeModal(sub)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#00C2FF]/15 hover:bg-[#00C2FF] text-[#00C2FF] hover:text-[#0A2540] font-bold text-[11px] transition cursor-pointer"
                      >
                        Grade & Approve
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Graded ({sub.score || 100}%)
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: GRADE & APPROVE MODAL */}
      {gradingSubmission && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setGradingSubmission(null)}
              className="absolute right-5 top-5 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#00C2FF]/10 text-[#00C2FF] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Review & Assign Grade</h3>
                <p className="text-xs text-slate-400">{gradingSubmission.course}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Student:</span>
                <strong className="text-white">{gradingSubmission.student}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assignment:</span>
                <span className="text-slate-200">{gradingSubmission.assignment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Code Repository:</span>
                <span className="text-[#00C2FF] font-mono">{gradingSubmission.repoUrl}</span>
              </div>
            </div>

            <form onSubmit={handleSubmitGrade} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Grade Score (0 - 100)
                </label>
                <div className="relative">
                  <input
                    required
                    type="number"
                    min="0"
                    max="100"
                    value={gradeScore}
                    onChange={(e) => setGradeScore(Number(e.target.value))}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-base font-bold outline-none focus:border-[#00C2FF]"
                  />
                  <span className="absolute right-4 top-3 text-slate-400 font-bold">%</span>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Faculty Remarks & Feedback
                </label>
                <textarea
                  rows={3}
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setGradingSubmission(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 shadow-lg shadow-[#00C2FF]/20"
                >
                  <Check className="w-4 h-4" /> Approve & Submit Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CREATE NEW COURSE MODULE */}
      {isCreatingCourse && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => setIsCreatingCourse(false)}
              className="absolute right-5 top-5 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#16E0BD]/10 text-[#16E0BD] flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Create New Course Module</h3>
                <p className="text-xs text-slate-400">Publish module to DAC Digital Campus</p>
              </div>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Course Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Autonomous Multi-Agent Workflows & Graph RAG"
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Academic School</label>
                <select
                  value={newCourseSchool}
                  onChange={(e) => setNewCourseSchool(e.target.value)}
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                >
                  <option value="School of Artificial Intelligence & Data Systems">School of Artificial Intelligence & Data Systems</option>
                  <option value="School of Cybersecurity & Intelligence Defense">School of Cybersecurity & Intelligence Defense</option>
                  <option value="School of Advanced Software Engineering">School of Advanced Software Engineering</option>
                  <option value="School of Cloud & DevOps Engineering">School of Cloud & DevOps Engineering</option>
                  <option value="School of Robotics & Autonomous Systems">School of Robotics & Autonomous Systems</option>
                  <option value="School of Quantum Computing">School of Quantum Computing</option>
                  <option value="School of Bio-Informatics & Genomics">School of Bio-Informatics & Genomics</option>
                  <option value="School of Aerospace Systems">School of Aerospace Systems</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Cohort Batch</label>
                  <input
                    type="text"
                    value={newCourseCohort}
                    onChange={(e) => setNewCourseCohort(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Estimated Enrolled</label>
                  <input
                    type="number"
                    value={newCourseStudents}
                    onChange={(e) => setNewCourseStudents(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:border-[#00C2FF]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingCourse(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#00C2FF] to-[#16E0BD] text-[#0A2540] font-bold flex items-center gap-1.5 shadow-lg shadow-[#00C2FF]/20"
                >
                  <Save className="w-4 h-4" /> Publish to Studio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
