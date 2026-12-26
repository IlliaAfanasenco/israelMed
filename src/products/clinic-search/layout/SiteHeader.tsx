import { CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { brand } from '@/config/brand';
import { Link } from '@/i18n/navigation';
import { getButtonClasses } from '@/ui/button-styles';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { ToothPinLogo } from '@/ui/ToothPinLogo';
import { MainNavigation } from './MainNavigation';

export function SiteHeader({ visitCount }: { visitCount: number }) {
  const translate = useTranslations('navigation');

  return (
    <header className="flex flex-wrap items-center gap-x-6 border-b border-line px-4 lg:h-14 lg:flex-nowrap lg:gap-x-10 lg:px-5">
      <Link href="/" className="flex items-center gap-2 py-3">
        <ToothPinLogo className="h-8 lg:h-7" />
        <span className="heading-tight text-xl font-bold lg:text-lg">{brand.clinicSearchName}</span>
      </Link>
      <div className="order-last min-w-0 basis-full lg:order-none lg:basis-auto lg:self-stretch">
        <MainNavigation />
      </div>
      <div className="ms-auto flex items-center gap-1 lg:gap-2">
        <LanguageSwitcher />
        <Link href="/visits" className={getButtonClasses('soft')}>
          <CalendarDays className="size-4.5" aria-hidden="true" />
          <span className="max-sm:sr-only">{translate('visits')}</span>
          {visitCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-xs text-white">
              {visitCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
