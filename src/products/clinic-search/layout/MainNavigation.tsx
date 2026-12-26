'use client';

import clsx from 'clsx';
import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

const navigationItems = [
  { href: '/', labelKey: 'findClinics' },
  { href: '/saved', labelKey: 'saved', Icon: Heart },
  { href: '/compare', labelKey: 'compare' },
  { href: '/how-it-works', labelKey: 'howItWorks' },
] as const;

export function MainNavigation() {
  const translate = useTranslations('navigation');
  const pathname = usePathname();

  return (
    <nav aria-label={translate('label')} className="h-full overflow-x-auto">
      <ul className="flex h-full gap-5 whitespace-nowrap lg:gap-6">
        {navigationItems.map((item) => {
          const isCurrent = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={clsx(
                  'flex h-full min-h-11 items-center gap-2 border-b-2 pt-0.5',
                  isCurrent ? 'border-brand font-semibold text-brand' : 'border-transparent hover:text-brand',
                )}
              >
                {'Icon' in item && <item.Icon className="size-4.5" aria-hidden="true" />}
                {translate(item.labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
