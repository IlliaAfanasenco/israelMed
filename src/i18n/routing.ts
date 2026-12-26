import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ru', 'he'],
  defaultLocale: 'en',
  // English lives at "/", the other languages at "/ru" and "/he"
  localePrefix: 'as-needed',
});

export type Locale = (typeof routing.locales)[number];

export function getTextDirection(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'he' ? 'rtl' : 'ltr';
}

/** Page address with the language prefix. For code that runs outside React, such as WhatsApp replies. */
export function getLocalizedPath(path: string, locale: Locale): string {
  if (locale === routing.defaultLocale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}
