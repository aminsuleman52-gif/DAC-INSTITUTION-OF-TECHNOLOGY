'use client';

import { SCHOOLS_CATALOG } from '@/lib/constants';
import {
  AUTHORIZED_ADMIN_WHITELIST,
  AUTHORIZED_INSTRUCTOR_WHITELIST,
  UserRole,
} from '@/lib/authConfig';

export interface StoreCourse {
  id: string;
  slug: string;
  title: string;
  description: string;
  schoolId: string;
  school: string;
  category: string;
  thumbnailUrl: string;
  level: 'Foundational' | 'Professional' | 'Executive';
  duration: string;
  priceUSD: number;
  priceETB: number;
  originalPriceUSD?: number;
  originalPriceETB?: number;
  badge?: string;
  mobileFriendly?: boolean;
  mode: string;
  status: 'Draft' | 'Published' | 'Archived';
  instructorEmail: string;
  instructorName: string;
  updatedAt: string;
}

export interface StoreModule {
  id: string;
  programId: string;
  moduleNumber: number;
  title: string;
  durationWeeks: number;
  topics: string[];
}

export interface StoreLesson {
  id: string;
  moduleId: string;
  programId: string;
  lessonOrder: number;
  title: string;
  description: string;
  videoUrl: string;
  materialUrl: string;
  duration: string;
}

export interface StoreLessonProgress {
  userEmail: string;
  lessonId: string;
  programId: string;
  completed: boolean;
  bookmarked: boolean;
}

export interface StoreLessonComment {
  id: string;
  lessonId: string;
  programId: string;
  authorName: string;
  authorRole: string;
  content: string;
  createdAt: string;
}

export interface StoreAssessment {
  id: string;
  programId: string;
  courseTitle: string;
  title: string;
  type: 'Midterm Exam' | 'Final Exam' | 'Assignment';
  instructions: string;
  maxScore: number;
  dueDate: string | null;
  status: 'Draft' | 'Published';
  createdBy: string;
  createdAt: string;
}

export interface StoreSubmission {
  id: string;
  assessmentId?: string;
  programId: string;
  course: string;
  studentEmail: string;
  student: string;
  assignment: string;
  submittedAt: string;
  repoUrl: string;
  answerText?: string;
  status: 'Pending' | 'Graded';
  score?: number;
  feedback?: string;
}

export interface StoreEnrollment {
  id: string;
  userEmail: string;
  userName: string;
  phone?: string;
  programId: string;
  courseTitle: string;
  school: string;
  situation: string;
  participationRate: number;
  attendance: string;
  currentModule: string;
  progressPercent: number;
  startDate: string;
  lastActive: string;
}

export interface StoreCartItem {
  id: string;
  userEmail: string;
  programId: string;
  title: string;
  school: string;
  duration: string;
  priceUSD: number;
  priceETB: number;
  addedAt: string;
}

export interface StoreOrder {
  id: string;
  transactionId: string;
  studentName: string;
  studentEmail: string;
  couponCode?: string;
  discountPercent: number;
  totalUSD: number;
  totalETB: number;
  paymentMethod: string;
  paymentReference: string;
  status: 'Completed' | 'Pending' | 'Failed';
  createdAt: string;
  courses: { programId: string; title: string; school: string; priceUSD: number; priceETB: number }[];
}

export interface StoreCertificate {
  id: string;
  learner: string;
  learnerEmail?: string;
  course: string;
  schoolName?: string;
  issueDate: string;
  grade?: string;
  finalScore?: number;
  issuer: string;
  status: 'valid' | 'revoked';
}

export interface StoreContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'Unread' | 'Read';
  createdAt: string;
}

export interface StoreActivityLog {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface StoreUserAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

const KEYS = {
  USERS: 'dac_registered_users',
  COURSES: 'dac_lms_courses',
  MODULES: 'dac_lms_modules',
  LESSONS: 'dac_lms_lessons',
  PROGRESS: 'dac_lms_progress',
  COMMENTS: 'dac_lms_comments',
  ASSESSMENTS: 'dac_lms_assessments',
  SUBMISSIONS: 'dac_lms_submissions',
  ENROLLMENTS: 'dac_lms_enrollments',
  CART: 'dac_lms_cart',
  ORDERS: 'dac_lms_orders',
  CERTIFICATES: 'dac_issued_certificates',
  CONTACTS: 'dac_contact_messages',
  ADMISSIONS: 'dac_admissions',
  ACTIVITY: 'dac_activity_logs',
};

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to write ${key} to localStorage:`, e);
  }
}

function nowLabel(): string {
  return new Date().toLocaleString([], {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ensureLmsSeeded(): void {
  if (typeof window === 'undefined') return;

  // 1. Legacy offline store (non-production; no credential literals embedded)
  const existingUsers = readJSON<StoreUserAccount[]>(KEYS.USERS, []);
  const seedUsers: StoreUserAccount[] = [
    ...AUTHORIZED_ADMIN_WHITELIST.map((a, idx) => ({
      id: `adm-${idx + 1}`,
      name: a.name,
      email: a.email.toLowerCase(),
      password: '',
      role: 'admin' as const,
      phone: a.phone,
      isActive: true,
      createdAt: 'Jan 01, 2026',
    })),
    ...AUTHORIZED_INSTRUCTOR_WHITELIST.map((inst, idx) => ({
      id: `inst-${idx + 1}`,
      name: inst.name,
      email: inst.email.toLowerCase(),
      password: '',
      role: 'instructor' as const,
      phone: inst.phone,
      isActive: true,
      createdAt: 'Jan 05, 2026',
    })),
    {
      id: 'stu-1',
      name: 'Dawit Kebede Tadesse',
      email: 'student@dacinstitute.edu.et',
      password: '',
      role: 'student',
      phone: '+251922000000',
      isActive: true,
      createdAt: 'May 10, 2026',
    },
    {
      id: 'stu-2',
      name: 'Liya Kassa Mengistu',
      email: 'liya.kassa@gmail.com',
      password: '',
      role: 'student',
      phone: '+251911445566',
      isActive: true,
      createdAt: 'May 15, 2026',
    },
    {
      id: 'stu-3',
      name: 'Murad Sufiyan Muhammed',
      email: 'murad.sufiyan@dacinstitute.edu.et',
      password: '',
      role: 'student',
      phone: '+251960405019',
      isActive: true,
      createdAt: 'Apr 12, 2026',
    },
  ];

  let usersChanged = false;
  const mergedUsers = [...existingUsers];
  for (const su of seedUsers) {
    const idx = mergedUsers.findIndex((u) => u.email.toLowerCase() === su.email.toLowerCase());
    if (idx === -1) {
      mergedUsers.push(su);
      usersChanged = true;
    } else if (mergedUsers[idx].isActive === undefined) {
      mergedUsers[idx].isActive = true;
      mergedUsers[idx].id = mergedUsers[idx].id || su.id;
      mergedUsers[idx].createdAt = mergedUsers[idx].createdAt || su.createdAt;
      usersChanged = true;
    }
  }
  if (usersChanged || existingUsers.length === 0) {
    writeJSON(KEYS.USERS, mergedUsers);
  }

  // 2. Seed or sync Courses & Modules from SCHOOLS_CATALOG
  const existingCourses = readJSON<StoreCourse[]>(KEYS.COURSES, []);
  const existingModules = readJSON<StoreModule[]>(KEYS.MODULES, []);
  const nextCourses = [...existingCourses];
  const nextModules = [...existingModules];
  let catalogUpdated = existingCourses.length === 0;

  SCHOOLS_CATALOG.forEach((sch) => {
    const isCyberOrCloudOrNet = ['sch-cyber', 'sch-cloud', 'sch-net'].includes(sch.id);
    const instEmail = isCyberOrCloudOrNet ? 'aminsuleyman95@gmail.com' : 'salamurad123@gmail.com';
    const instName = isCyberOrCloudOrNet ? 'Dr. Amin Suleyman' : 'Prof. Sala Murad';

    sch.programs.forEach((p) => {
      if (!nextCourses.some((c) => c.id === p.id)) {
        nextCourses.push({
          id: p.id,
          slug: p.slug,
          title: p.name,
          description: p.description,
          schoolId: sch.id,
          school: sch.title,
          category: sch.title.replace('School of ', ''),
          thumbnailUrl: '/thumbnails/course-default.jpg',
          level: p.level,
          duration: p.duration,
          priceUSD: p.priceUSD,
          priceETB: p.priceETB,
          originalPriceUSD: Math.round(p.priceUSD * 1.25),
          originalPriceETB: Math.round(p.priceETB * 1.25),
          badge: sch.id === 'sch-kids' ? 'Ages 6–18' : p.level,
          mobileFriendly: true,
          mode: p.mode,
          status: 'Published',
          instructorEmail: instEmail,
          instructorName: instName,
          updatedAt: 'Dec 2026',
        });
        catalogUpdated = true;
      }

      p.modules.forEach((m) => {
        if (!nextModules.some((em) => em.id === m.id)) {
          nextModules.push({
            id: m.id,
            programId: p.id,
            moduleNumber: m.moduleNumber,
            title: m.title,
            durationWeeks: m.durationWeeks,
            topics: m.topics,
          });
          catalogUpdated = true;
        }
      });
    });
  });

  if (catalogUpdated) {
    writeJSON(KEYS.COURSES, nextCourses);
    writeJSON(KEYS.MODULES, nextModules);
  }

  // 3. Seed Lessons
  if (readJSON<StoreLesson[]>(KEYS.LESSONS, []).length === 0) {
    writeJSON<StoreLesson[]>(KEYS.LESSONS, [
      {
        id: 'les-ai-1',
        moduleId: 'm1',
        programId: 'prog-ai-01',
        lessonOrder: 1,
        title: 'Lesson 1: Multi-Head Attention Formulations & Latent Projections',
        description: 'Scaled dot-product attention, Q/K/V matrix projections, and positional encodings.',
        videoUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
        materialUrl: '/digital-library',
        duration: '42:15',
      },
      {
        id: 'les-ai-2',
        moduleId: 'm1',
        programId: 'prog-ai-01',
        lessonOrder: 2,
        title: 'Lesson 2: Transformer Encoder & Decoder Blocks in PyTorch',
        description: 'Building residual connections, layer normalization, and causal attention masks.',
        videoUrl: '',
        materialUrl: '/digital-library',
        duration: '38:40',
      },
      {
        id: 'les-ai-3',
        moduleId: 'm2',
        programId: 'prog-ai-01',
        lessonOrder: 1,
        title: 'Lesson 3: Parameter-Efficient Fine-Tuning with LoRA & QLoRA',
        description: 'Quantizing 7B+ weights to 4-bit NF4 and training low-rank adapters.',
        videoUrl: '',
        materialUrl: '/digital-library',
        duration: '49:00',
      },
      {
        id: 'les-sec-1',
        moduleId: 'ms1',
        programId: 'prog-sec-01',
        lessonOrder: 1,
        title: 'Lesson 1: Perimeter Defense, Firewalls & MITRE ATT&CK Mapping',
        description: 'Enterprise network boundaries, IDS/IPS rules, and threat telemetry.',
        videoUrl: '',
        materialUrl: '/digital-library',
        duration: '45:00',
      },
    ]);
  }

  // 4. Seed Assessments
  if (readJSON<StoreAssessment[]>(KEYS.ASSESSMENTS, []).length === 0) {
    writeJSON<StoreAssessment[]>(KEYS.ASSESSMENTS, [
      {
        id: 'assess-1',
        programId: 'prog-ai-01',
        courseTitle: 'Generative AI & LLM Systems Professional',
        title: 'Midterm Exam: Transformer Architectures & Attention Math',
        type: 'Midterm Exam',
        instructions: 'Explain scaled dot-product attention, derive gradient flow through residual blocks, and provide your PyTorch implementation.',
        maxScore: 100,
        dueDate: '2026-12-20T23:59',
        status: 'Published',
        createdBy: 'Prof. Sala Murad',
        createdAt: 'Sep 15, 2026',
      },
      {
        id: 'assess-2',
        programId: 'prog-ai-01',
        courseTitle: 'Generative AI & LLM Systems Professional',
        title: 'Final Exam: Enterprise Multi-Agent RAG Deployment',
        type: 'Final Exam',
        instructions: 'Architect and evaluate an end-to-end RAG pipeline with citation grounding and guardrails.',
        maxScore: 100,
        dueDate: '2027-01-15T23:59',
        status: 'Published',
        createdBy: 'Prof. Sala Murad',
        createdAt: 'Sep 18, 2026',
      },
      {
        id: 'assess-3',
        programId: 'prog-ai-01',
        courseTitle: 'Generative AI & LLM Systems Professional',
        title: 'Lab 3: LoRA Fine-Tuning & Quantization Pipeline',
        type: 'Assignment',
        instructions: 'Fine-tune a small instruction model using QLoRA and submit your GitHub repository URL.',
        maxScore: 100,
        dueDate: '2026-12-12T23:59',
        status: 'Published',
        createdBy: 'Prof. Sala Murad',
        createdAt: 'Sep 19, 2026',
      },
      {
        id: 'assess-4',
        programId: 'prog-sec-01',
        courseTitle: 'Ethical Hacking & Defensive SOC Operations',
        title: 'Midterm Exam: SOC Triage & SIEM Alert Correlation',
        type: 'Midterm Exam',
        instructions: 'Analyze incident logs, classify Indicators of Compromise, and write a containment plan.',
        maxScore: 100,
        dueDate: '2026-12-22T23:59',
        status: 'Published',
        createdBy: 'Dr. Amin Suleyman',
        createdAt: 'Sep 20, 2026',
      },
    ]);
  }

  // 5. Seed Enrollments
  if (readJSON<StoreEnrollment[]>(KEYS.ENROLLMENTS, []).length === 0) {
    writeJSON<StoreEnrollment[]>(KEYS.ENROLLMENTS, [
      {
        id: 'enr-1',
        userEmail: 'student@dacinstitute.edu.et',
        userName: 'Dawit Kebede Tadesse',
        phone: '+251922000000',
        programId: 'prog-ai-01',
        courseTitle: 'Generative AI & LLM Systems Professional',
        school: 'School of Artificial Intelligence',
        situation: 'Active & On Track',
        participationRate: 94,
        attendance: '23/24 Sessions',
        currentModule: 'Module 2: Fine-Tuning & Quantization (LoRA)',
        progressPercent: 62,
        startDate: 'Jun 01, 2026',
        lastActive: '1 hour ago',
      },
      {
        id: 'enr-2',
        userEmail: 'student@dacinstitute.edu.et',
        userName: 'Dawit Kebede Tadesse',
        phone: '+251922000000',
        programId: 'prog-sec-01',
        courseTitle: 'Ethical Hacking & Defensive SOC Operations',
        school: 'School of Cybersecurity',
        situation: 'Active & On Track',
        participationRate: 90,
        attendance: '20/24 Sessions',
        currentModule: 'Module 1: Threat Intelligence & Perimeter Defense',
        progressPercent: 45,
        startDate: 'Jul 01, 2026',
        lastActive: '3 hours ago',
      },
      {
        id: 'enr-3',
        userEmail: 'liya.kassa@gmail.com',
        userName: 'Liya Kassa Mengistu',
        phone: '+251911445566',
        programId: 'prog-sec-01',
        courseTitle: 'Ethical Hacking & Defensive SOC Operations',
        school: 'School of Cybersecurity',
        situation: 'Fast-Tracker',
        participationRate: 98,
        attendance: '24/24 Sessions',
        currentModule: 'Module 3: Offensive Penetration Testing',
        progressPercent: 78,
        startDate: 'May 15, 2026',
        lastActive: '12 mins ago',
      },
    ]);
  }

  // 6. Seed Submissions
  if (readJSON<StoreSubmission[]>(KEYS.SUBMISSIONS, []).length === 0) {
    writeJSON<StoreSubmission[]>(KEYS.SUBMISSIONS, [
      {
        id: 'sub-1',
        assessmentId: 'assess-3',
        programId: 'prog-ai-01',
        course: 'Generative AI & LLM Systems Professional',
        studentEmail: 'murad.sufiyan@dacinstitute.edu.et',
        student: 'Murad Sufiyan Muhammed',
        assignment: 'Assignment: Lab 3: LoRA Fine-Tuning & Quantization Pipeline',
        submittedAt: 'Sep 21, 2026 09:40 AM',
        repoUrl: 'https://github.com/murad-sufiyan/lora-quant-ditri',
        answerText: 'Completed 4-bit QLoRA fine-tuning on Qwen-7B with evaluation loss 0.42.',
        status: 'Pending',
      },
      {
        id: 'sub-2',
        assessmentId: 'assess-4',
        programId: 'prog-sec-01',
        course: 'Ethical Hacking & Defensive SOC Operations',
        studentEmail: 'liya.kassa@gmail.com',
        student: 'Liya Kassa Mengistu',
        assignment: 'Assignment: Lab 2: Wireshark Packet Forensics & Triage',
        submittedAt: 'Sep 20, 2026 04:15 PM',
        repoUrl: 'https://github.com/liya-kassa/forensics-lab-ditri',
        status: 'Pending',
      },
      {
        id: 'sub-3',
        assessmentId: 'assess-3',
        programId: 'prog-ai-01',
        course: 'Generative AI & LLM Systems Professional',
        studentEmail: 'student@dacinstitute.edu.et',
        student: 'Dawit Kebede Tadesse',
        assignment: 'Assignment: Lab 2: Custom Multi-Agent Tool Calling with LangGraph',
        submittedAt: 'Sep 19, 2026 02:10 PM',
        repoUrl: 'https://github.com/dawit-kebede/langgraph-agent-dac',
        status: 'Graded',
        score: 94,
        feedback: 'Clean state-machine orchestration and strong error handling.',
      },
    ]);
  }

  // 7. Seed Cart
  if (localStorage.getItem(KEYS.CART) === null) {
    writeJSON<StoreCartItem[]>(KEYS.CART, [
      {
        id: 'cart-seed-1',
        userEmail: 'student@dacinstitute.edu.et',
        programId: 'prog-cld-01',
        title: 'Multi-Cloud Infrastructure & Kubernetes Architecture',
        school: 'School of Cloud Computing',
        duration: '14 Weeks',
        priceUSD: 420,
        priceETB: 50400,
        addedAt: 'Sep 22, 2026 11:30 AM',
      },
    ]);
  }

  // 8. Seed Orders / Receipts
  if (readJSON<StoreOrder[]>(KEYS.ORDERS, []).length === 0) {
    writeJSON<StoreOrder[]>(KEYS.ORDERS, [
      {
        id: 'ord-seed-1',
        transactionId: 'TXN-2026-88401',
        studentName: 'Dawit Kebede Tadesse',
        studentEmail: 'student@dacinstitute.edu.et',
        discountPercent: 0,
        totalUSD: 400,
        totalETB: 48000,
        paymentMethod: 'Telebirr SuperApp',
        paymentReference: 'TB-99238128-ETH',
        status: 'Completed',
        createdAt: 'Aug 10, 2026 10:15 AM',
        courses: [
          {
            programId: 'prog-ai-01',
            title: 'Generative AI & LLM Systems Professional',
            school: 'School of Artificial Intelligence',
            priceUSD: 400,
            priceETB: 48000,
          },
        ],
      },
    ]);
  }

  // 9. Seed Certificates
  if (readJSON<StoreCertificate[]>(KEYS.CERTIFICATES, []).length === 0) {
    writeJSON<StoreCertificate[]>(KEYS.CERTIFICATES, [
      {
        id: 'DAC-2026-AI-884',
        learner: 'Murad Sufiyan Muhammed',
        learnerEmail: 'murad.sufiyan@dacinstitute.edu.et',
        course: 'Generative AI & LLM Systems Professional',
        schoolName: 'School of Artificial Intelligence',
        issueDate: 'August 15, 2026',
        grade: 'Distinction (4.0 / 4.0)',
        finalScore: 98,
        issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
        status: 'valid',
      },
      {
        id: 'DAC-2026-CYBER-502',
        learner: 'Murad Sufiyan Muhammed',
        learnerEmail: 'murad.sufiyan@dacinstitute.edu.et',
        course: 'Certified Ethical Hacker & SOC Operations Specialist',
        schoolName: 'School of Cybersecurity',
        issueDate: 'June 20, 2026',
        grade: 'Distinction (Honor Roll)',
        finalScore: 96,
        issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
        status: 'valid',
      },
      {
        id: 'DITRI-CERT-2026-9842',
        learner: 'Dr. Mohammedamin Abadiga',
        course: 'Advanced Autonomous Systems & Research Fellowship',
        schoolName: 'School of Artificial Intelligence',
        issueDate: 'January 10, 2026',
        grade: 'Fellowship Laureate',
        finalScore: 100,
        issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
        status: 'valid',
      },
    ]);
  }

  // 10. Seed Activity Logs
  if (readJSON<StoreActivityLog[]>(KEYS.ACTIVITY, []).length === 0) {
    writeJSON<StoreActivityLog[]>(KEYS.ACTIVITY, [
      {
        id: 'act-1',
        actorName: 'Prof. Sala Murad',
        actorRole: 'instructor',
        action: 'COURSE_PUBLISHED',
        details: 'Published Generative AI & LLM Systems Professional',
        createdAt: 'Sep 20, 2026 09:00 AM',
      },
      {
        id: 'act-2',
        actorName: 'Dawit Kebede Tadesse',
        actorRole: 'student',
        action: 'PAYMENT_COMPLETED',
        details: 'Completed Telebirr tuition payment (48,000 ETB) - TXN-2026-88401',
        createdAt: 'Aug 10, 2026 10:15 AM',
      },
      {
        id: 'act-3',
        actorName: 'Amin Suleman',
        actorRole: 'admin',
        action: 'CERTIFICATE_ISSUED',
        details: 'Issued Distinction credential DAC-2026-AI-884 to Murad Sufiyan Muhammed',
        createdAt: 'Aug 15, 2026 02:30 PM',
      },
    ]);
  }
}

export function appendActivityLog(actorName: string, actorRole: string, action: string, details: string): void {
  ensureLmsSeeded();
  const logs = readJSON<StoreActivityLog[]>(KEYS.ACTIVITY, []);
  logs.unshift({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    actorName,
    actorRole,
    action,
    details,
    createdAt: nowLabel(),
  });
  writeJSON(KEYS.ACTIVITY, logs.slice(0, 120));
}

export const lmsStore = {
  // Users
  getUsers(): StoreUserAccount[] {
    ensureLmsSeeded();
    return readJSON<StoreUserAccount[]>(KEYS.USERS, []);
  },
  saveUsers(users: StoreUserAccount[]) {
    writeJSON(KEYS.USERS, users);
  },
  toggleUserActive(userId: string, actorName: string): StoreUserAccount[] {
    const users = this.getUsers();
    const updated = users.map((u) => {
      if (u.id === userId || u.email === userId) {
        const nextActive = !u.isActive;
        appendActivityLog(
          actorName,
          'admin',
          nextActive ? 'USER_ACTIVATED' : 'USER_SUSPENDED',
          `${nextActive ? 'Activated' : 'Suspended'} account ${u.email}`
        );
        return { ...u, isActive: nextActive };
      }
      return u;
    });
    this.saveUsers(updated);
    return updated;
  },

  // Courses
  getCourses(onlyPublished = false): StoreCourse[] {
    ensureLmsSeeded();
    const all = readJSON<StoreCourse[]>(KEYS.COURSES, []);
    return onlyPublished ? all.filter((c) => c.status === 'Published') : all;
  },
  getCourseByIdOrSlug(idOrSlug: string): StoreCourse | undefined {
    return this.getCourses().find((c) => c.id === idOrSlug || c.slug === idOrSlug);
  },
  createCourse(input: Omit<StoreCourse, 'id' | 'slug' | 'updatedAt'>, actorName: string, actorRole: string): StoreCourse {
    const courses = this.getCourses();
    const slug =
      input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 50) +
      '-' +
      Math.random().toString(36).slice(2, 6);
    const created: StoreCourse = {
      ...input,
      id: `prog-${Date.now()}`,
      slug,
      updatedAt: nowLabel(),
    };
    writeJSON(KEYS.COURSES, [created, ...courses]);
    appendActivityLog(
      actorName,
      actorRole,
      created.status === 'Published' ? 'COURSE_PUBLISHED' : 'COURSE_DRAFT_SAVED',
      `${created.status === 'Published' ? 'Published' : 'Saved draft'} course "${created.title}"`
    );
    return created;
  },
  updateCourse(id: string, patch: Partial<StoreCourse>, actorName: string, actorRole: string): StoreCourse | null {
    const courses = this.getCourses();
    let updatedItem: StoreCourse | null = null;
    const next = courses.map((c) => {
      if (c.id === id || c.slug === id) {
        updatedItem = { ...c, ...patch, updatedAt: nowLabel() };
        return updatedItem;
      }
      return c;
    });
    if (updatedItem) {
      writeJSON(KEYS.COURSES, next);
      appendActivityLog(
        actorName,
        actorRole,
        (updatedItem as StoreCourse).status === 'Published' ? 'COURSE_PUBLISHED' : 'COURSE_UPDATED',
        `Updated course "${(updatedItem as StoreCourse).title}" (${(updatedItem as StoreCourse).status})`
      );
    }
    return updatedItem;
  },

  // Modules & Lessons
  getModules(programId: string): StoreModule[] {
    ensureLmsSeeded();
    return readJSON<StoreModule[]>(KEYS.MODULES, [])
      .filter((m) => m.programId === programId)
      .sort((a, b) => a.moduleNumber - b.moduleNumber);
  },
  addModule(programId: string, title: string, durationWeeks: number, actorName: string): StoreModule {
    ensureLmsSeeded();
    const all = readJSON<StoreModule[]>(KEYS.MODULES, []);
    const current = all.filter((m) => m.programId === programId);
    const created: StoreModule = {
      id: `mod-${Date.now()}`,
      programId,
      moduleNumber: current.length + 1,
      title,
      durationWeeks,
      topics: [],
    };
    writeJSON(KEYS.MODULES, [...all, created]);
    appendActivityLog(actorName, 'instructor', 'MODULE_CREATED', `Added topic "${title}" to ${programId}`);
    return created;
  },
  deleteModule(moduleId: string): void {
    const all = readJSON<StoreModule[]>(KEYS.MODULES, []);
    writeJSON(KEYS.MODULES, all.filter((m) => m.id !== moduleId));
    const lessons = readJSON<StoreLesson[]>(KEYS.LESSONS, []);
    writeJSON(KEYS.LESSONS, lessons.filter((l) => l.moduleId !== moduleId));
  },
  getLessons(programId?: string): StoreLesson[] {
    ensureLmsSeeded();
    const all = readJSON<StoreLesson[]>(KEYS.LESSONS, []);
    return programId
      ? all.filter((l) => l.programId === programId).sort((a, b) => a.lessonOrder - b.lessonOrder)
      : all;
  },
  addLesson(input: Omit<StoreLesson, 'id' | 'lessonOrder'>, actorName: string): StoreLesson {
    ensureLmsSeeded();
    const all = readJSON<StoreLesson[]>(KEYS.LESSONS, []);
    const modLessons = all.filter((l) => l.moduleId === input.moduleId);
    const created: StoreLesson = {
      ...input,
      id: `les-${Date.now()}`,
      lessonOrder: modLessons.length + 1,
    };
    writeJSON(KEYS.LESSONS, [...all, created]);
    appendActivityLog(actorName, 'instructor', 'LESSON_CREATED', `Added lesson "${input.title}"`);
    return created;
  },
  deleteLesson(lessonId: string): void {
    const all = readJSON<StoreLesson[]>(KEYS.LESSONS, []);
    writeJSON(KEYS.LESSONS, all.filter((l) => l.id !== lessonId));
  },

  // Progress & Bookmarks
  getProgress(userEmail: string, programId: string): StoreLessonProgress[] {
    ensureLmsSeeded();
    const email = userEmail.toLowerCase();
    return readJSON<StoreLessonProgress[]>(KEYS.PROGRESS, []).filter(
      (p) => p.userEmail.toLowerCase() === email && p.programId === programId
    );
  },
  toggleLessonProgress(
    userEmail: string,
    programId: string,
    lessonId: string,
    patch: { completed?: boolean; bookmarked?: boolean }
  ): number {
    ensureLmsSeeded();
    const email = userEmail.toLowerCase();
    const all = readJSON<StoreLessonProgress[]>(KEYS.PROGRESS, []);
    const idx = all.findIndex(
      (p) => p.userEmail.toLowerCase() === email && p.lessonId === lessonId
    );
    if (idx >= 0) {
      all[idx] = {
        ...all[idx],
        completed: patch.completed ?? all[idx].completed,
        bookmarked: patch.bookmarked ?? all[idx].bookmarked,
      };
    } else {
      all.push({
        userEmail: email,
        lessonId,
        programId,
        completed: patch.completed ?? false,
        bookmarked: patch.bookmarked ?? false,
      });
    }
    writeJSON(KEYS.PROGRESS, all);

    // Recalculate enrollment progress
    const totalLessons = this.getLessons(programId).length;
    const completedCount = all.filter(
      (p) => p.userEmail.toLowerCase() === email && p.programId === programId && p.completed
    ).length;
    const pct = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

    const enrollments = this.getEnrollments();
    const nextEnrollments = enrollments.map((e) =>
      e.userEmail.toLowerCase() === email && e.programId === programId
        ? {
            ...e,
            progressPercent: pct,
            situation: pct === 100 ? 'Completed' : e.situation,
            lastActive: 'Just now',
          }
        : e
    );
    writeJSON(KEYS.ENROLLMENTS, nextEnrollments);
    return pct;
  },

  // Comments
  getComments(programId: string): StoreLessonComment[] {
    ensureLmsSeeded();
    return readJSON<StoreLessonComment[]>(KEYS.COMMENTS, []).filter(
      (c) => c.programId === programId
    );
  },
  addComment(
    lessonId: string,
    programId: string,
    authorName: string,
    authorRole: string,
    content: string
  ): StoreLessonComment {
    ensureLmsSeeded();
    const all = readJSON<StoreLessonComment[]>(KEYS.COMMENTS, []);
    const created: StoreLessonComment = {
      id: `cmt-${Date.now()}`,
      lessonId,
      programId,
      authorName,
      authorRole,
      content,
      createdAt: nowLabel(),
    };
    writeJSON(KEYS.COMMENTS, [created, ...all]);
    appendActivityLog(authorName, authorRole, 'LESSON_COMMENT_POSTED', `Posted discussion note in ${programId}`);
    return created;
  },

  // Assessments
  getAssessments(programId?: string): StoreAssessment[] {
    ensureLmsSeeded();
    const all = readJSON<StoreAssessment[]>(KEYS.ASSESSMENTS, []);
    return programId ? all.filter((a) => a.programId === programId) : all;
  },
  createAssessment(
    input: Omit<StoreAssessment, 'id' | 'createdAt'>,
    actorName: string
  ): StoreAssessment {
    const all = this.getAssessments();
    const created: StoreAssessment = {
      ...input,
      id: `assess-${Date.now()}`,
      createdAt: nowLabel(),
    };
    writeJSON(KEYS.ASSESSMENTS, [created, ...all]);
    appendActivityLog(actorName, 'instructor', 'ASSESSMENT_CREATED', `Created ${created.type}: "${created.title}"`);
    return created;
  },
  updateAssessment(id: string, patch: Partial<StoreAssessment>, actorName: string): void {
    const all = this.getAssessments();
    writeJSON(
      KEYS.ASSESSMENTS,
      all.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
    appendActivityLog(actorName, 'instructor', 'ASSESSMENT_UPDATED', `Updated assessment ${id}`);
  },
  deleteAssessment(id: string): void {
    const all = this.getAssessments();
    writeJSON(KEYS.ASSESSMENTS, all.filter((a) => a.id !== id));
  },

  // Submissions
  getSubmissions(): StoreSubmission[] {
    ensureLmsSeeded();
    return readJSON<StoreSubmission[]>(KEYS.SUBMISSIONS, []);
  },
  createSubmission(
    input: Omit<StoreSubmission, 'id' | 'submittedAt' | 'status'>
  ): StoreSubmission {
    const all = this.getSubmissions();
    const created: StoreSubmission = {
      ...input,
      id: `sub-${Date.now()}`,
      submittedAt: nowLabel(),
      status: 'Pending',
    };
    writeJSON(KEYS.SUBMISSIONS, [created, ...all]);
    appendActivityLog(input.student, 'student', 'SUBMISSION_CREATED', `Submitted "${input.assignment}"`);
    return created;
  },
  gradeSubmission(id: string, score: number, feedback: string, instructorName: string): void {
    const all = this.getSubmissions();
    writeJSON(
      KEYS.SUBMISSIONS,
      all.map((s) =>
        s.id === id ? { ...s, status: 'Graded', score, feedback } : s
      )
    );
    appendActivityLog(instructorName, 'instructor', 'SUBMISSION_GRADED', `Graded submission ${id} (${score}/100)`);
  },

  // Enrollments
  getEnrollments(userEmail?: string): StoreEnrollment[] {
    ensureLmsSeeded();
    const all = readJSON<StoreEnrollment[]>(KEYS.ENROLLMENTS, []);
    if (!userEmail) return all;
    const clean = userEmail.toLowerCase();
    return all.filter((e) => e.userEmail.toLowerCase() === clean);
  },

  // Cart & Checkout
  getCart(userEmail?: string): StoreCartItem[] {
    ensureLmsSeeded();
    const all = readJSON<StoreCartItem[]>(KEYS.CART, []);
    if (!userEmail) return all;
    const clean = userEmail.toLowerCase();
    return all.filter((c) => c.userEmail.toLowerCase() === clean);
  },
  addToCart(userEmail: string, programId: string): boolean {
    const course = this.getCourseByIdOrSlug(programId);
    if (!course) return false;
    const all = this.getCart();
    const exists = all.some(
      (c) => c.userEmail.toLowerCase() === userEmail.toLowerCase() && c.programId === course.id
    );
    if (exists) return true;
    all.unshift({
      id: `cart-${Date.now()}`,
      userEmail: userEmail.toLowerCase(),
      programId: course.id,
      title: course.title,
      school: course.school,
      duration: course.duration,
      priceUSD: course.priceUSD,
      priceETB: course.priceETB,
      addedAt: nowLabel(),
    });
    writeJSON(KEYS.CART, all);
    return true;
  },
  removeFromCart(cartItemId: string): void {
    const all = this.getCart();
    writeJSON(KEYS.CART, all.filter((c) => c.id !== cartItemId));
  },
  checkoutCart(
    user: { name: string; email: string; phone?: string },
    coupon: string,
    paymentMethod: string,
    paymentReference: string
  ): StoreOrder | null {
    const userCart = this.getCart(user.email);
    if (userCart.length === 0) return null;

    const cleanCoupon = coupon.trim().toUpperCase();
    const discountPercent = cleanCoupon === 'DAC2026' || cleanCoupon === 'MURAD' ? 15 : 0;
    const subUSD = userCart.reduce((s, c) => s + c.priceUSD, 0);
    const subETB = userCart.reduce((s, c) => s + c.priceETB, 0);
    const totalUSD = Math.round(subUSD * (1 - discountPercent / 100));
    const totalETB = Math.round(subETB * (1 - discountPercent / 100));

    const txnId = `TXN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const order: StoreOrder = {
      id: `ord-${Date.now()}`,
      transactionId: txnId,
      studentName: user.name,
      studentEmail: user.email.toLowerCase(),
      couponCode: discountPercent > 0 ? cleanCoupon : undefined,
      discountPercent,
      totalUSD,
      totalETB,
      paymentMethod: paymentMethod || 'Telebirr SuperApp',
      paymentReference: paymentReference.trim() || `PAY-${Date.now().toString().slice(-8)}`,
      status: 'Completed',
      createdAt: nowLabel(),
      courses: userCart.map((c) => ({
        programId: c.programId,
        title: c.title,
        school: c.school,
        priceUSD: c.priceUSD,
        priceETB: c.priceETB,
      })),
    };

    const orders = readJSON<StoreOrder[]>(KEYS.ORDERS, []);
    writeJSON(KEYS.ORDERS, [order, ...orders]);

    // Unlock enrollments automatically
    const enrollments = this.getEnrollments();
    const nextEnrollments = [...enrollments];
    for (const item of userCart) {
      const already = nextEnrollments.some(
        (e) => e.userEmail.toLowerCase() === user.email.toLowerCase() && e.programId === item.programId
      );
      if (!already) {
        nextEnrollments.unshift({
          id: `enr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          userEmail: user.email.toLowerCase(),
          userName: user.name,
          phone: user.phone,
          programId: item.programId,
          courseTitle: item.title,
          school: item.school,
          situation: 'Active & On Track',
          participationRate: 100,
          attendance: '1/24 Sessions',
          currentModule: 'Module 1: Foundations',
          progressPercent: 0,
          startDate: nowLabel(),
          lastActive: 'Just now',
        });
      }
    }
    writeJSON(KEYS.ENROLLMENTS, nextEnrollments);

    // Clear user's cart
    const remainingCart = this.getCart().filter(
      (c) => c.userEmail.toLowerCase() !== user.email.toLowerCase()
    );
    writeJSON(KEYS.CART, remainingCart);

    appendActivityLog(
      user.name,
      'student',
      'PAYMENT_COMPLETED',
      `Completed ${order.paymentMethod} payment (${order.totalETB.toLocaleString()} ETB) - ${txnId}`
    );

    return order;
  },
  getOrders(userEmail?: string): StoreOrder[] {
    ensureLmsSeeded();
    const all = readJSON<StoreOrder[]>(KEYS.ORDERS, []);
    if (!userEmail) return all;
    return all.filter((o) => o.studentEmail.toLowerCase() === userEmail.toLowerCase());
  },

  // Certificates
  getCertificates(userEmail?: string): StoreCertificate[] {
    ensureLmsSeeded();
    const all = readJSON<StoreCertificate[]>(KEYS.CERTIFICATES, []);
    if (!userEmail) return all;
    const clean = userEmail.toLowerCase();
    return all.filter((c) => c.learnerEmail?.toLowerCase() === clean && c.status === 'valid');
  },
  verifyCertificate(certId: string): StoreCertificate | null {
    const clean = certId.trim().toUpperCase();
    return this.getCertificates().find((c) => c.id.toUpperCase() === clean) || null;
  },
  issueCertificate(
    studentName: string,
    studentEmail: string,
    courseTitle: string,
    grade: string,
    adminName: string
  ): StoreCertificate {
    const all = this.getCertificates();
    const certId = `DAC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const created: StoreCertificate = {
      id: certId,
      learner: studentName,
      learnerEmail: studentEmail.toLowerCase() || undefined,
      course: courseTitle,
      issueDate: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      grade: grade || 'Distinction',
      finalScore: 95,
      issuer: 'DAC Institute of Technology, Research and Innovation (DITRI)',
      status: 'valid',
    };
    writeJSON(KEYS.CERTIFICATES, [created, ...all]);
    appendActivityLog(adminName, 'admin', 'CERTIFICATE_ISSUED', `Issued ${certId} to ${studentName}`);
    return created;
  },

  // Contact Messages
  getContactMessages(): StoreContactMessage[] {
    ensureLmsSeeded();
    return readJSON<StoreContactMessage[]>(KEYS.CONTACTS, []);
  },
  addContactMessage(name: string, email: string, message: string): StoreContactMessage {
    const all = this.getContactMessages();
    const created: StoreContactMessage = {
      id: `msg-${Date.now()}`,
      name,
      email,
      message,
      status: 'Unread',
      createdAt: nowLabel(),
    };
    writeJSON(KEYS.CONTACTS, [created, ...all]);
    appendActivityLog(name, 'guest', 'CONTACT_INQUIRY', `Submitted inquiry from ${email}`);
    return created;
  },

  // Activity Logs
  getActivityLogs(): StoreActivityLog[] {
    ensureLmsSeeded();
    return readJSON<StoreActivityLog[]>(KEYS.ACTIVITY, []);
  },
};
