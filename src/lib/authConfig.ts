export type UserRole = 'student' | 'instructor' | 'admin' | 'sme' | 'school_admin';

export interface StaffWhitelistEntry {
  name: string;
  email: string;
  phone: string;
  title: string;
}

export type AdminWhitelistEntry = StaffWhitelistEntry;
export type FacultyWhitelistEntry = StaffWhitelistEntry;

export const AUTHORIZED_ADMIN_WHITELIST: StaffWhitelistEntry[] = [
  {
    name: 'Amin Suleman',
    email: 'aminsuleman52@gmail.com',
    phone: '+251911520119',
    title: 'Managing Director & Founder',
  },
  {
    name: 'Murad Sufiyan',
    email: 'muradsufiyan60@gmail.com',
    phone: '+251960405019',
    title: 'Executive Vice President & Co-Founder',
  },
];

export const AUTHORIZED_INSTRUCTOR_WHITELIST: StaffWhitelistEntry[] = [
  {
    name: 'Prof. Sala Murad',
    email: 'salamurad123@gmail.com',
    phone: '+251911002233',
    title: 'Faculty Chair of Artificial Intelligence & Systems',
  },
  {
    name: 'Dr. Amin Suleyman',
    email: 'aminsuleyman95@gmail.com',
    phone: '+251922334455',
    title: 'Distinguished Professor of Cybersecurity & Networks',
  },
];

export const AUTHORIZED_SME_WHITELIST: StaffWhitelistEntry[] = [
  {
    name: 'Dr. Abebe Bekele',
    email: 'sme@dacinstitute.edu.et',
    phone: '+251911778899',
    title: 'Lead Subject Matter Expert & Curriculum Auditor',
  },
];

export const AUTHORIZED_SCHOOL_ADMIN_WHITELIST: StaffWhitelistEntry[] = [
  {
    name: 'Hanna Girma',
    email: 'schooladmin@dacinstitute.edu.et',
    phone: '+251911889900',
    title: 'Academic School Administration Officer',
  },
];

const RESTRICTED_WHITELISTS: Record<
  Exclude<UserRole, 'student'>,
  StaffWhitelistEntry[]
> = {
  admin: AUTHORIZED_ADMIN_WHITELIST,
  instructor: AUTHORIZED_INSTRUCTOR_WHITELIST,
  sme: AUTHORIZED_SME_WHITELIST,
  school_admin: AUTHORIZED_SCHOOL_ADMIN_WHITELIST,
};

export const ROLE_PORTAL_PATHS: Record<UserRole, string> = {
  admin: '/admin',
  instructor: '/instructor',
  student: '/student',
  sme: '/sme',
  school_admin: '/school-admin',
};

export function findWhitelistEntry(
  role: Exclude<UserRole, 'student'>,
  email: string
): StaffWhitelistEntry | undefined {
  if (!email) return undefined;
  const clean = email.trim().toLowerCase();
  return RESTRICTED_WHITELISTS[role].find((e) => e.email.toLowerCase() === clean);
}

export function resolveStaffRoleByEmail(
  email: string
): { role: Exclude<UserRole, 'student'>; entry: StaffWhitelistEntry } | null {
  for (const role of ['admin', 'instructor', 'sme', 'school_admin'] as const) {
    const entry = findWhitelistEntry(role, email);
    if (entry) return { role, entry };
  }
  return null;
}

export function isAuthorizedAdminEmail(email: string): boolean {
  return Boolean(findWhitelistEntry('admin', email));
}

export function isAuthorizedInstructorEmail(email: string): boolean {
  return Boolean(findWhitelistEntry('instructor', email));
}

export function isAuthorizedSmeEmail(email: string): boolean {
  return Boolean(findWhitelistEntry('sme', email));
}

export function isAuthorizedSchoolAdminEmail(email: string): boolean {
  return Boolean(findWhitelistEntry('school_admin', email));
}

export function isAuthorizedForRole(role: UserRole, email: string): boolean {
  if (role === 'student') return true;
  return Boolean(findWhitelistEntry(role, email));
}

export function parseUserRole(input: unknown): UserRole {
  if (
    input === 'admin' ||
    input === 'instructor' ||
    input === 'sme' ||
    input === 'school_admin'
  ) {
    return input;
  }
  return 'student';
}

export function validatePasswordStrength(password: string, prefix = 'Password'): string | null {
  if (password.length < 6) {
    return `${prefix} must be at least 6 characters long.`;
  }
  if (!/\d/.test(password)) {
    return `${prefix} must contain at least one numeric digit (0-9).`;
  }
  if (!/[A-Z]/.test(password)) {
    return `${prefix} must contain at least one uppercase letter (A-Z).`;
  }
  if (!/[a-z]/.test(password)) {
    return `${prefix} must contain at least one lowercase letter (a-z).`;
  }
  if (!/[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(password)) {
    return `${prefix} must contain at least one special symbol or hashtag (e.g. @, $, #).`;
  }
  return null;
}
