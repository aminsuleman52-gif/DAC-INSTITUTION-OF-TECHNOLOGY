export type UserRole = 'student' | 'instructor' | 'admin';

export interface AdminWhitelistEntry {
  name: string;
  email: string;
  phone: string;
  title: string;
}

export interface FacultyWhitelistEntry {
  name: string;
  email: string;
  phone: string;
  title: string;
}

export const AUTHORIZED_ADMIN_WHITELIST: AdminWhitelistEntry[] = [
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

export const AUTHORIZED_INSTRUCTOR_WHITELIST: FacultyWhitelistEntry[] = [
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

export function isAuthorizedAdminEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_WHITELIST.some((a) => a.email.toLowerCase() === clean);
}

export function isAuthorizedInstructorEmail(email: string): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return AUTHORIZED_INSTRUCTOR_WHITELIST.some((inst) => inst.email.toLowerCase() === clean);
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
