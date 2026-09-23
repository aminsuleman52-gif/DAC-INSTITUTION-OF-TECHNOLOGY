'use client';

import { usePathname, useRouter } from 'next/navigation';
import enMessages from '../../messages/en.json';
import omMessages from '../../messages/om.json';
import amMessages from '../../messages/am.json';

export type Locale = 'en' | 'om' | 'am';
export type LocaleCode = 'EN' | 'OM' | 'AM';

const dictionaries: Record<Locale, typeof enMessages> = {
  en: enMessages,
  om: omMessages,
  am: amMessages,
};

export function getDictionary(locale: string): typeof enMessages {
  const norm = (locale || 'en').toLowerCase() as Locale;
  return dictionaries[norm] || dictionaries.en;
}

export function translate(dict: any, key: string, fallback?: string): string {
  if (!dict) return fallback || key;
  const parts = key.split('.');
  let current = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return fallback || key;
    }
  }
  return typeof current === 'string' ? current : fallback || key;
}

export function useTranslation() {
  const pathname = usePathname() || '/en';
  const router = useRouter();

  // Extract locale from path, e.g. /om/about -> 'om'
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase();
  const locale: Locale = (firstSegment === 'om' || firstSegment === 'am') ? firstSegment : 'en';
  const localeCode: LocaleCode = locale.toUpperCase() as LocaleCode;

  const messages = getDictionary(locale);

  const t = (key: string, fallback?: string): string => {
    return translate(messages, key, fallback);
  };

  const changeLocale = (nextLocale: string) => {
    const targetLocale = (nextLocale || 'en').toLowerCase() as Locale;
    const currentSegments = pathname.split('/').filter(Boolean);

    // If current starts with a locale, replace it; otherwise prepend
    let newPath = '';
    if (currentSegments.length > 0 && ['en', 'om', 'am'].includes(currentSegments[0].toLowerCase())) {
      const rest = currentSegments.slice(1).join('/');
      newPath = `/${targetLocale}${rest ? `/${rest}` : ''}`;
    } else {
      newPath = `/${targetLocale}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
    }

    // Set cookie for persistence & perform clean navigation
    if (typeof window !== 'undefined') {
      document.cookie = `NEXT_LOCALE=${targetLocale}; path=/; max-age=31536000; SameSite=Lax`;
      window.location.href = newPath;
    } else {
      router.push(newPath);
      router.refresh();
    }
  };

  return {
    locale,
    localeCode,
    messages,
    t,
    changeLocale,
  };
}
