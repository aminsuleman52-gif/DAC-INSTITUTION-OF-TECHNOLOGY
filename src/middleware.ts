import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LOCALES = ['en', 'om', 'am'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if pathname starts with a supported locale
  const pathnameHasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (pathnameHasLocale) {
    return NextResponse.next();
  }

  // Get preferred or saved locale from cookie, fallback to 'en'
  const savedLocale = request.cookies.get('NEXT_LOCALE')?.value?.toLowerCase();
  const locale = (savedLocale && LOCALES.includes(savedLocale)) ? savedLocale : 'en';

  // Redirect to localized path (e.g. / -> /en, /about -> /en/about)
  const targetPath = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(new URL(targetPath, request.url));
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|branding|banners|icons|videos|thumbnails).*)'],
};