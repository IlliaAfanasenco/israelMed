import type { Locale } from '@/i18n/routing';

const lettersByLocale: Record<Locale, RegExp> = {
  he: /\p{Script=Hebrew}/gu,
  ru: /\p{Script=Cyrillic}/gu,
  en: /\p{Script=Latin}/gu,
};

/** Finds the language by its alphabet. Returns null for texts without letters, such as "?" or "[image]". */
export function detectLanguage(text: string): Locale | null {
  if (/^\[\w+\]$/.test(text)) return null;

  const letterCounts = Object.entries(lettersByLocale).map(([locale, letters]) => ({
    locale: locale as Locale,
    count: text.match(letters)?.length ?? 0,
  }));
  const mostFrequent = letterCounts.reduce((best, current) => (current.count > best.count ? current : best));
  return mostFrequent.count > 0 ? mostFrequent.locale : null;
}
