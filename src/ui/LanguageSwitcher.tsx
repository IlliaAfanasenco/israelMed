'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';

const localeNames: Record<Locale, string> = { en: 'EN', ru: 'RU', he: 'עב' };

export function LanguageSwitcher() {
  const translate = useTranslations('common');
  const currentLocale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isSwitching, startSwitching] = useTransition();

  function switchLocale(locale: Locale) {
    const query = searchParams.toString();
    startSwitching(() => router.replace(query ? `${pathname}?${query}` : pathname, { locale }));
  }

  return (
    <div className="relative">
      <Globe className="pointer-events-none absolute start-2 top-1/2 size-4.5 -translate-y-1/2" aria-hidden="true" />
      <select
        aria-label={translate('language')}
        value={currentLocale}
        disabled={isSwitching}
        onChange={(event) => switchLocale(event.target.value as Locale)}
        className="h-11 appearance-none lg:h-9 rounded-lg bg-transparent ps-9 pe-8 font-semibold hover:bg-surface"
      >
        {routing.locales.map((locale) => (
          <option key={locale} value={locale}>
            {localeNames[locale]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />
    </div>
  );
}
