'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FloatingAgentWidget } from '@/components/ai/FloatingAgentWidget';
import { useAuth } from '@/lib/authContext';

const PORTAL_SEGMENTS = new Set(['admin', 'student', 'instructor', 'sme', 'school-admin']);

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const { isLoggedIn } = useAuth();

  const segments = pathname.split('/').filter(Boolean);
  const secondSegment = segments[1]?.toLowerCase() || '';
  const firstSegment = segments[0]?.toLowerCase() || '';
  const isPortalRoute =
    PORTAL_SEGMENTS.has(secondSegment) || PORTAL_SEGMENTS.has(firstSegment);

  return (
    <div className="min-h-screen flex flex-col bg-[#061322] text-slate-100 antialiased">
      {!isPortalRoute && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isPortalRoute && !isLoggedIn && <Footer />}
      <FloatingAgentWidget />
    </div>
  );
}
