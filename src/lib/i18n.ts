'use client';

import { usePathname, useRouter } from 'next/navigation';
import enMessages from '../../messages/en.json';
import omMessages from '../../messages/om.json';
import amMessages from '../../messages/am.json';
import arMessages from '../../messages/ar.json';

export type Locale = 'en' | 'om' | 'am' | 'ar';
export type LocaleCode = 'EN' | 'OM' | 'AM' | 'AR';

const SUPPORTED_LOCALES: Locale[] = ['en', 'om', 'am', 'ar'];

const dictionaries: Record<Locale, typeof enMessages> = {
  en: enMessages,
  om: omMessages,
  am: amMessages,
  ar: arMessages,
};

export function getDictionary(locale: string): typeof enMessages {
  const norm = (locale || 'en').toLowerCase() as Locale;
  return dictionaries[norm] || dictionaries.en;
}

export function translate(dict: unknown, key: string, fallback?: string): string {
  if (!dict || typeof dict !== 'object') return fallback || key;
  const parts = key.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return fallback || key;
    }
  }
  return typeof current === 'string' ? current : fallback || key;
}

export function useTranslation() {
  const pathname = usePathname() || '/en';
  const router = useRouter();

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase() as Locale | undefined;
  const locale: Locale =
    firstSegment && SUPPORTED_LOCALES.includes(firstSegment) ? firstSegment : 'en';
  const localeCode: LocaleCode = locale.toUpperCase() as LocaleCode;

  const messages = getDictionary(locale);

  const t = (key: string, fallback?: string): string => {
    return translate(messages, key, fallback);
  };

  const changeLocale = (nextLocale: string) => {
    const candidate = (nextLocale || 'en').toLowerCase() as Locale;
    const targetLocale: Locale = SUPPORTED_LOCALES.includes(candidate) ? candidate : 'en';
    const currentSegments = pathname.split('/').filter(Boolean);

    let newPath = '';
    if (
      currentSegments.length > 0 &&
      SUPPORTED_LOCALES.includes(currentSegments[0].toLowerCase() as Locale)
    ) {
      const rest = currentSegments.slice(1).join('/');
      newPath = `/${targetLocale}${rest ? `/${rest}` : ''}`;
    } else {
      newPath = `/${targetLocale}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
    }

    if (typeof window !== 'undefined') {
      document.cookie = `NEXT_LOCALE=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = targetLocale;
      document.documentElement.dir = targetLocale === 'ar' ? 'rtl' : 'ltr';
      fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredLocale: targetLocale }),
      }).catch(() => {});
      router.push(newPath);
      router.refresh();
    }
  };

  return {
    locale,
    localeCode,
    isRtl: locale === 'ar',
    messages,
    t,
    changeLocale,
  };
}
