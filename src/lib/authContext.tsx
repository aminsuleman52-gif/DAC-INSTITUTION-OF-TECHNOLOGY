'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  phone?: string;
  avatar?: string;
  isLoggedIn: boolean;
}

export interface RegisteredAccount {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'instructor' | 'admin';
  phone?: string;
}

export interface AdminWhitelistEntry {
  name: string;
  email: string;
  phone: string;
  title: string;
}

// Exactly 1 to 3 maximum admin slots as instructed by user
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

export const isAuthorizedAdminEmail = (email: string): boolean => {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_WHITELIST.some((a) => a.email.toLowerCase() === clean);
};

export interface FacultyWhitelistEntry {
  name: string;
  email: string;
  phone: string;
  title: string;
}

// Exactly 2 authorized instructors as instructed by user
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

export const isAuthorizedInstructorEmail = (email: string): boolean => {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return AUTHORIZED_INSTRUCTOR_WHITELIST.some((inst) => inst.email.toLowerCase() === clean);
};

interface AuthResponse {
  success: boolean;
  message: string;
  user?: UserProfile;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoggedIn: boolean;
  hasApplied: boolean;
  applyAdmission: (applicationData: any) => void;
  resetApplicationStatus: () => void;
  registerUser: (name: string, email: string, password: string, role?: 'student' | 'instructor' | 'admin', phone?: string) => AuthResponse;
  loginUser: (email: string, password: string, role?: 'student' | 'instructor' | 'admin') => AuthResponse;
  updateUser: (data: Partial<UserProfile>) => void;
  changePassword: (currentPassword: string, newPassword: string) => AuthResponse;
  logout: () => void;
}

const SEED_ACCOUNTS: RegisteredAccount[] = [
  {
    name: 'Amin Suleman',
    email: 'aminsuleman52@gmail.com',
    password: 'AdminPassword@2026',
    role: 'admin',
    phone: '+251911520119',
  },
  {
    name: 'Murad Sufiyan',
    email: 'muradsufiyan60@gmail.com',
    password: 'AdminPassword@2026',
    role: 'admin',
    phone: '+251960405019',
  },
  {
    name: 'Prof. Sala Murad',
    email: 'salamurad123@gmail.com',
    password: 'InstructorPassword@2026',
    role: 'instructor',
    phone: '+251911002233',
  },
  {
    name: 'Dr. Amin Suleyman',
    email: 'aminsuleyman95@gmail.com',
    password: 'InstructorPassword@2026',
    role: 'instructor',
    phone: '+251922334455',
  },
  {
    name: 'Dawit Kebede Tadesse',
    email: 'student@dacinstitute.edu.et',
    password: 'Password@123',
    role: 'student',
    phone: '+251922000000',
  },
];

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  hasApplied: false,
  applyAdmission: () => {},
  resetApplicationStatus: () => {},
  registerUser: () => ({ success: false, message: '' }),
  loginUser: () => ({ success: false, message: '' }),
  updateUser: () => {},
  changePassword: () => ({ success: false, message: '' }),
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hasApplied, setHasApplied] = useState<boolean>(false);

  // Initialize accounts, active user, and application state
  useEffect(() => {
    try {
      // 1. Load or sync registered accounts with authorized admin accounts
      const storedAccounts = localStorage.getItem('dac_registered_users');
      let accounts: RegisteredAccount[] = storedAccounts ? JSON.parse(storedAccounts) : [];

      // Ensure both authorized admins exist in storage with role: 'admin'
      AUTHORIZED_ADMIN_WHITELIST.forEach((whitelisted) => {
        const idx = accounts.findIndex((a) => a.email.toLowerCase() === whitelisted.email.toLowerCase());
        if (idx >= 0) {
          accounts[idx] = {
            ...accounts[idx],
            name: whitelisted.name,
            role: 'admin',
            phone: whitelisted.phone,
          };
        } else {
          accounts.push({
            name: whitelisted.name,
            email: whitelisted.email,
            password: 'AdminPassword@2026',
            role: 'admin',
            phone: whitelisted.phone,
          });
        }
      });

      // Ensure both authorized instructors exist in storage with role: 'instructor'
      AUTHORIZED_INSTRUCTOR_WHITELIST.forEach((whitelisted) => {
        const idx = accounts.findIndex((a) => a.email.toLowerCase() === whitelisted.email.toLowerCase());
        if (idx >= 0) {
          accounts[idx] = {
            ...accounts[idx],
            name: whitelisted.name,
            role: 'instructor',
            phone: whitelisted.phone,
          };
        } else {
          accounts.push({
            name: whitelisted.name,
            email: whitelisted.email,
            password: 'InstructorPassword@2026',
            role: 'instructor',
            phone: whitelisted.phone,
          });
        }
      });

      // Ensure other default seed accounts exist if empty
      SEED_ACCOUNTS.forEach((seed) => {
        if (!accounts.some((a) => a.email.toLowerCase() === seed.email.toLowerCase())) {
          accounts.push(seed);
        }
      });

      localStorage.setItem('dac_registered_users', JSON.stringify(accounts));

      // 2. Load active session
      const storedSession = localStorage.getItem('dac_auth_user');
      if (storedSession) {
        const parsedUser: UserProfile = JSON.parse(storedSession);
        // If the logged in user is one of the whitelisted admins, guarantee role 'admin'
        if (isAuthorizedAdminEmail(parsedUser.email)) {
          const adminEntry = AUTHORIZED_ADMIN_WHITELIST.find(
            (a) => a.email.toLowerCase() === parsedUser.email.toLowerCase()
          );
          parsedUser.role = 'admin';
          if (adminEntry) {
            parsedUser.name = adminEntry.name;
            parsedUser.phone = adminEntry.phone;
          }
          localStorage.setItem('dac_auth_user', JSON.stringify(parsedUser));
        } else if (isAuthorizedInstructorEmail(parsedUser.email)) {
          const instEntry = AUTHORIZED_INSTRUCTOR_WHITELIST.find(
            (i) => i.email.toLowerCase() === parsedUser.email.toLowerCase()
          );
          parsedUser.role = 'instructor';
          if (instEntry) {
            parsedUser.name = instEntry.name;
            parsedUser.phone = instEntry.phone;
          }
          localStorage.setItem('dac_auth_user', JSON.stringify(parsedUser));
        }
        setUser(parsedUser);
      }

      // 3. Load application status
      const storedHasApplied = localStorage.getItem('dac_has_applied');
      if (storedHasApplied === 'true') {
        setHasApplied(true);
      }
    } catch (e) {
      console.error('Failed to initialize DAC Auth System', e);
    }
  }, []);

  const getRegisteredUsers = (): RegisteredAccount[] => {
    try {
      const stored = localStorage.getItem('dac_registered_users');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to read registered users', e);
    }
    return SEED_ACCOUNTS;
  };

  const registerUser = (
    name: string,
    email: string,
    password: string,
    role: 'student' | 'instructor' | 'admin' = 'student',
    phone?: string
  ): AuthResponse => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanName || !password) {
      return { success: false, message: 'Please fill in all required fields.' };
    }

    // STRICT ADMIN WHITELIST ENFORCEMENT
    if (role === 'admin' && !isAuthorizedAdminEmail(cleanEmail)) {
      return {
        success: false,
        message: 'You cannot register as Admin if you are not an authorized administrator. Please select Student or Instructor.',
      };
    }

    // STRICT INSTRUCTOR WHITELIST ENFORCEMENT
    if (role === 'instructor' && !isAuthorizedInstructorEmail(cleanEmail)) {
      return {
        success: false,
        message: 'You cannot register as Instructor if you are not an authorized faculty member. Please select Student / Learner.',
      };
    }

    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    if (!/\d/.test(password)) {
      return { success: false, message: 'Password must contain at least one numeric digit (0-9).' };
    }

    if (!/[A-Z]/.test(password)) {
      return { success: false, message: 'Password must contain at least one uppercase letter (A-Z).' };
    }

    if (!/[a-z]/.test(password)) {
      return { success: false, message: 'Password must contain at least one lowercase letter (a-z).' };
    }

    if (!/[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(password)) {
      return { success: false, message: 'Password must contain at least one special symbol or hashtag (e.g. @, $, #).' };
    }

    const currentUsers = getRegisteredUsers();
    const existing = currentUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existing) {
      return {
        success: false,
        message: 'This email is already registered! One email can only register once. Please sign in.',
      };
    }

    const isWhitelistedAdmin = isAuthorizedAdminEmail(cleanEmail);
    const adminEntry = AUTHORIZED_ADMIN_WHITELIST.find((a) => a.email.toLowerCase() === cleanEmail);

    const isWhitelistedInstructor = isAuthorizedInstructorEmail(cleanEmail);
    const instructorEntry = AUTHORIZED_INSTRUCTOR_WHITELIST.find((i) => i.email.toLowerCase() === cleanEmail);

    const newAccount: RegisteredAccount = {
      name: adminEntry ? adminEntry.name : instructorEntry ? instructorEntry.name : cleanName,
      email: cleanEmail,
      password,
      role: isWhitelistedAdmin ? 'admin' : isWhitelistedInstructor ? 'instructor' : role,
      phone: adminEntry?.phone || instructorEntry?.phone || phone,
    };

    const updatedUsers = [...currentUsers, newAccount];
    try {
      localStorage.setItem('dac_registered_users', JSON.stringify(updatedUsers));
    } catch (e) {
      console.error('Failed to save registered users', e);
    }

    return {
      success: true,
      message: 'Account created successfully! You can now sign in with your credentials.',
    };
  };

  const loginUser = (
    email: string,
    password: string,
    role: 'student' | 'instructor' | 'admin' = 'student'
  ): AuthResponse => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return { success: false, message: 'Please provide both your email and password.' };
    }

    // STRICT ADMIN WHITELIST CHECK
    if (role === 'admin' && !isAuthorizedAdminEmail(cleanEmail)) {
      return {
        success: false,
        message: 'Access Denied: You cannot sign in as Admin. Only authorized institutional administrators are permitted.',
      };
    }

    // STRICT INSTRUCTOR WHITELIST CHECK
    if (role === 'instructor' && !isAuthorizedInstructorEmail(cleanEmail)) {
      return {
        success: false,
        message: 'Access Denied: You cannot sign in as Instructor. Only authorized faculty members are permitted.',
      };
    }

    const currentUsers = getRegisteredUsers();
    const existing = currentUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!existing) {
      return {
        success: false,
        message: 'No account found with this email. You must sign up first before signing in!',
      };
    }

    if (existing.password !== password) {
      return {
        success: false,
        message: 'Incorrect password. Please check your password and try again.',
      };
    }

    const isWhitelistedAdmin = isAuthorizedAdminEmail(cleanEmail);
    const adminEntry = AUTHORIZED_ADMIN_WHITELIST.find((a) => a.email.toLowerCase() === cleanEmail);

    const isWhitelistedInstructor = isAuthorizedInstructorEmail(cleanEmail);
    const instructorEntry = AUTHORIZED_INSTRUCTOR_WHITELIST.find((i) => i.email.toLowerCase() === cleanEmail);

    // If an existing account has role: 'admin' but is NOT in the whitelist, block them
    if (existing.role === 'admin' && !isWhitelistedAdmin) {
      return {
        success: false,
        message: 'Access Denied: This administrator account is not on the authorized whitelist.',
      };
    }

    // If an existing account has role: 'instructor' but is NOT in the faculty whitelist, block them
    if (existing.role === 'instructor' && !isWhitelistedInstructor) {
      return {
        success: false,
        message: 'Access Denied: This instructor account is not on the authorized faculty whitelist.',
      };
    }

    const effectiveRole: 'student' | 'instructor' | 'admin' = isWhitelistedAdmin
      ? 'admin'
      : isWhitelistedInstructor
      ? 'instructor'
      : (existing.role || role);

    const activeUser: UserProfile = {
      name: isWhitelistedAdmin && adminEntry 
        ? adminEntry.name 
        : isWhitelistedInstructor && instructorEntry 
        ? instructorEntry.name 
        : existing.name,
      email: existing.email,
      role: effectiveRole,
      phone: adminEntry?.phone || instructorEntry?.phone || existing.phone,
      isLoggedIn: true,
    };

    setUser(activeUser);
    try {
      localStorage.setItem('dac_auth_user', JSON.stringify(activeUser));
    } catch (e) {
      console.error('Failed to save active user', e);
    }

    return {
      success: true,
      message: `Welcome back, ${activeUser.name}!`,
      user: activeUser,
    };
  };

  const updateUser = (data: Partial<UserProfile>) => {
    if (!user) return;
    const updated: UserProfile = { ...user, ...data };
    setUser(updated);
    try {
      localStorage.setItem('dac_auth_user', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update active user', e);
    }
  };

  const changePassword = (currentPassword: string, newPassword: string): AuthResponse => {
    if (!user || !user.email) {
      return { success: false, message: 'You must be signed in to change your password.' };
    }

    if (!currentPassword || !newPassword) {
      return { success: false, message: 'Please provide both your current and new password.' };
    }

    const currentUsers = getRegisteredUsers();
    let userIndex = currentUsers.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());

    if (userIndex === -1) {
      // If user account is not yet in directory, register their account record
      currentUsers.push({
        name: user.name || 'User',
        email: user.email,
        password: currentPassword,
        role: user.role || 'student',
        phone: user.phone || '',
      });
      userIndex = currentUsers.length - 1;
    }

    if (currentUsers[userIndex].password && currentUsers[userIndex].password !== currentPassword) {
      return { success: false, message: 'The current password you entered is incorrect.' };
    }

    if (newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }

    if (!/\d/.test(newPassword)) {
      return { success: false, message: 'New password must contain at least one numeric digit (0-9).' };
    }

    if (!/[A-Z]/.test(newPassword)) {
      return { success: false, message: 'New password must contain at least one uppercase letter (A-Z).' };
    }

    if (!/[a-z]/.test(newPassword)) {
      return { success: false, message: 'New password must contain at least one lowercase letter (a-z).' };
    }

    if (!/[@$#!%*?&^()_+={}\[\]:;"'<>,.~`|\\]/.test(newPassword)) {
      return { success: false, message: 'New password must contain at least one special symbol or hashtag (e.g. @, $, #).' };
    }

    // Update password in registered accounts
    currentUsers[userIndex].password = newPassword;
    try {
      localStorage.setItem('dac_registered_users', JSON.stringify(currentUsers));
      // Also update active session record
      const activeUser = { ...user };
      localStorage.setItem('dac_auth_user', JSON.stringify(activeUser));
    } catch (e) {
      console.error('Failed to update password in storage', e);
      return { success: false, message: 'Failed to write password to persistent local storage.' };
    }

    return {
      success: true,
      message: 'Password successfully updated and securely saved!',
    };
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('dac_auth_user');
    } catch (e) {
      console.error('Failed to clear active user', e);
    }
  };

  const applyAdmission = (applicationData: any) => {
    setHasApplied(true);
    try {
      localStorage.setItem('dac_has_applied', 'true');
      const existing = JSON.parse(localStorage.getItem('dac_admissions') || '[]');
      existing.push({
        ...applicationData,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('dac_admissions', JSON.stringify(existing));
    } catch (e) {
      console.error('Failed to save admission application', e);
    }
  };

  const resetApplicationStatus = () => {
    setHasApplied(false);
    try {
      localStorage.removeItem('dac_has_applied');
    } catch (e) {
      console.error('Failed to reset application status', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user && user.isLoggedIn,
        hasApplied,
        applyAdmission,
        resetApplicationStatus,
        registerUser,
        loginUser,
        updateUser,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
