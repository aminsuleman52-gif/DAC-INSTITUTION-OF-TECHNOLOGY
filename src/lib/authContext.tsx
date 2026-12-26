'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserRole } from '@/lib/authConfig';

export type { UserRole } from '@/lib/authConfig';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  preferredLocale?: string;
  preferredTheme?: string;
  isLoggedIn: boolean;
}

export interface AdmissionSubmissionInput {
  fullName: string;
  email: string;
  phone: string;
  targetSchool: string;
  paymentMethod: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user?: UserProfile;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  hasApplied: boolean;
  refreshSession: () => Promise<void>;
  applyAdmission: (applicationData: AdmissionSubmissionInput) => Promise<AuthResponse>;
  resetApplicationStatus: () => void;
  registerUser: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
    phone?: string
  ) => Promise<AuthResponse>;
  loginUser: (email: string, password: string, role?: UserRole) => Promise<AuthResponse>;
  updateUser: (data: Partial<UserProfile>) => Promise<AuthResponse>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResponse>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  isLoggedIn: false,
  hasApplied: false,
  refreshSession: async () => {},
  applyAdmission: async () => ({ success: false, message: '' }),
  resetApplicationStatus: () => {},
  registerUser: async () => ({ success: false, message: '' }),
  loginUser: async () => ({ success: false, message: '' }),
  updateUser: async () => ({ success: false, message: '' }),
  changePassword: async () => ({ success: false, message: '' }),
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hasApplied, setHasApplied] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        setHasApplied(false);
        return;
      }
      const data = await res.json();
      setUser(data?.user ?? null);
      setHasApplied(Boolean(data?.hasApplied));
    } catch (err) {
      console.error('Failed to load session:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const registerUser = async (
    name: string,
    email: string,
    password: string,
    role: UserRole = 'student',
    phone?: string
  ): Promise<AuthResponse> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, phone }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          message: data?.message || 'Registration failed.',
        };
      }
      setUser(data.user);
      return {
        success: true,
        message: data.message || 'Account created successfully!',
        user: data.user,
      };
    } catch {
      return { success: false, message: 'Network error while creating account.' };
    }
  };

  const loginUser = async (
    email: string,
    password: string,
    role: UserRole = 'student'
  ): Promise<AuthResponse> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        return {
          success: false,
          message: data?.message || 'Sign in failed.',
        };
      }
      setUser(data.user);
      await refreshSession();
      return {
        success: true,
        message: data.message || 'Signed in successfully!',
        user: data.user,
      };
    } catch {
      return { success: false, message: 'Network error while signing in.' };
    }
  };

  const updateUser = async (data: Partial<UserProfile>): Promise<AuthResponse> => {
    if (!user) return { success: false, message: 'Not signed in.' };
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.success) {
        return { success: false, message: payload?.message || 'Failed to update profile.' };
      }
      setUser(payload.user);
      return { success: true, message: 'Profile updated.', user: payload.user };
    } catch {
      return { success: false, message: 'Network error while updating profile.' };
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<AuthResponse> => {
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const payload = await res.json();
      return {
        success: Boolean(res.ok && payload?.success),
        message: payload?.message || 'Failed to change password.',
      };
    } catch {
      return { success: false, message: 'Network error while changing password.' };
    }
  };

  const logout = async () => {
    setUser(null);
    setHasApplied(false);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const applyAdmission = async (
    applicationData: AdmissionSubmissionInput
  ): Promise<AuthResponse> => {
    try {
      const res = await fetch('/api/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationData),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.success) {
        return {
          success: false,
          message: payload?.message || 'Failed to submit admission application.',
        };
      }
      setHasApplied(true);
      return {
        success: true,
        message: payload?.message || 'Application submitted successfully!',
      };
    } catch {
      return { success: false, message: 'Failed to submit admission application.' };
    }
  };

  const resetApplicationStatus = () => {
    setHasApplied(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isLoggedIn: !!user && user.isLoggedIn,
        hasApplied,
        refreshSession,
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
