import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ROLE_PORTAL_PATHS, UserRole } from '@/lib/authConfig';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const LOCALES = ['en', 'om', 'am', 'ar'];

const PORTAL_ROUTE_ROLES: Array<{ prefix: string; role: UserRole }> = [
  { prefix: '/admin', role: 'admin' },
  { prefix: '/instructor', role: 'instructor' },
  { prefix: '/student', role: 'student' },
  { prefix: '/sme', role: 'sme' },
  { prefix: '/school-admin', role: 'school_admin' },
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if pathname starts with a supported locale
  const matchedLocale = LOCALES.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (!matchedLocale) {
    const savedLocale = request.cookies.get('NEXT_LOCALE')?.value?.toLowerCase();
    const locale = savedLocale && LOCALES.includes(savedLocale) ? savedLocale : 'en';
    const targetPath = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
    return NextResponse.redirect(new URL(targetPath, request.url));
  }

  // Strip locale prefix to enforce strict role-based access control
  const subpath = pathname.slice(`/${matchedLocale}`.length) || '/';
  const isAuthPage = subpath === '/login' || subpath === '/register';
  const matchedPortal = PORTAL_ROUTE_ROLES.find(
    (p) => subpath === p.prefix || subpath.startsWith(`${p.prefix}/`)
  );

  if (isAuthPage) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);
    if (session) {
      const targetPortal = ROLE_PORTAL_PATHS[session.role] || '/student';
      return NextResponse.redirect(new URL(`/${matchedLocale}${targetPortal}`, request.url));
    }
  }

  if (matchedPortal) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      const loginUrl = new URL(`/${matchedLocale}/login`, request.url);
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('reason', 'auth_required');
      loginUrl.searchParams.set('role', matchedPortal.role);
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== matchedPortal.role) {
      const targetPortal = ROLE_PORTAL_PATHS[session.role] || '/student';
      return NextResponse.redirect(new URL(`/${matchedLocale}${targetPortal}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|branding|banners|icons|videos|thumbnails).*)'],
};
