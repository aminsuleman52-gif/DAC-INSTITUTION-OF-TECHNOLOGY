'use client';

import React, { useEffect } from 'react';
import { AuthProvider } from '@/lib/authContext';
import { ThemeProvider } from '@/lib/themeContext';
import { useTranslation } from '@/lib/i18n';

const LocaleDirectionSync: React.FC = () => {
  const { locale, isRtl } = useTranslation();

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }
  }, [locale, isRtl]);

  return null;
};

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider>
      <LocaleDirectionSync />
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
};
