export type UserRole = 'student' | 'instructor' | 'admin' | 'researcher';

export interface UserSession {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  verifiedStatus: boolean;
}

export interface StudentEnrollment {
  id: string;
  courseId: string;
  courseTitle: string;
  schoolSlug: string;
  instructorName: string;
  progressPercentage: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  nextLessonTitle: string;
  certificateEligible: boolean;
  certificateId?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentTitle: string;
  courseTitle: string;
  submittedAt: string;
  status: 'Pending Review' | 'Graded' | 'Action Required';
  score?: number;
  totalPoints: number;
  feedback?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  date: string;
  programName: string;
  amount: number;
  currency: 'ETB' | 'USD';
  gateway: 'Telebirr' | 'CBE Birr' | 'Chapa' | 'Bank Transfer';
  paymentStatus: 'Paid' | 'Processing' | 'Failed';
}

export interface OperationalKPIs {
  totalRegisteredStudents: number;
  completionRateTargetPercent: number;
  activeEnrolledBatches: number;
  projectedAnnualRevenueUSD: number;
  verifiedCertificatesIssued: number;
}