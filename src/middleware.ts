import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session';

const LOCALES = ['en', 'om', 'am', 'ar'];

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
  const isStudentRoute = subpath === '/student' || subpath.startsWith('/student/');
  const isInstructorRoute = subpath === '/instructor' || subpath.startsWith('/instructor/');
  const isAdminRoute = subpath === '/admin' || subpath.startsWith('/admin/');

  if (isStudentRoute || isInstructorRoute || isAdminRoute) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      const loginUrl = new URL(`/${matchedLocale}/login`, request.url);
      loginUrl.searchParams.set('next', pathname);
      loginUrl.searchParams.set('reason', 'auth_required');
      return NextResponse.redirect(loginUrl);
    }

    if (isAdminRoute && session.role !== 'admin') {
      return NextResponse.redirect(new URL(`/${matchedLocale}/${session.role}`, request.url));
    }

    if (isInstructorRoute && session.role !== 'instructor') {
      return NextResponse.redirect(new URL(`/${matchedLocale}/${session.role}`, request.url));
    }

    if (isStudentRoute && session.role !== 'student') {
      return NextResponse.redirect(new URL(`/${matchedLocale}/${session.role}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|branding|banners|icons|videos|thumbnails).*)'],
};
