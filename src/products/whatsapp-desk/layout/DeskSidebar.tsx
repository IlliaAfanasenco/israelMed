'use client';

import clsx from 'clsx';
import {
  Bot,
  BotMessageSquare,
  Building2,
  CalendarDays,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  PlugZap,
  ScrollText,
  Settings2,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { brand } from '@/config/brand';
import { Link, usePathname } from '@/i18n/navigation';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { ToothPinLogo } from '@/ui/ToothPinLogo';
import { signOut } from '../authentication/authentication-actions';
import type { StaffRole } from '../authentication/staff.types';

const navigationItems = [
  { href: '/admin', labelKey: 'overview', Icon: LayoutDashboard, scope: 'clinic' },
  { href: '/admin/conversations', labelKey: 'conversations', Icon: MessagesSquare, scope: 'clinic' },
  { href: '/admin/appointments', labelKey: 'appointments', Icon: CalendarDays, scope: 'clinic' },
  { href: '/admin/clinic', labelKey: 'clinicSettings', Icon: Settings2, scope: 'clinicManager' },
  { href: '/admin/auto-replies', labelKey: 'autoReplies', Icon: Bot, scope: 'clinicManager' },
  { href: '/admin/staff', labelKey: 'staff', Icon: Users, scope: 'staffManager' },
  { href: '/admin/clinics', labelKey: 'clinics', Icon: Building2, scope: 'platform' },
  { href: '/admin/shared-auto-replies', labelKey: 'sharedAutoReplies', Icon: BotMessageSquare, scope: 'platform' },
  { href: '/admin/connection', labelKey: 'connection', Icon: PlugZap, scope: 'platform' },
  { href: '/admin/journal', labelKey: 'journal', Icon: ScrollText, scope: 'platform' },
  { href: '/admin/password', labelKey: 'password', Icon: KeyRound, scope: 'everybody' },
] as const;

interface DeskSidebarProps {
  /** Missing until a platform administrator chooses a clinic. */
  clinicName: string | undefined;
  role: StaffRole;
  waitingConversationCount: number;
  newAppointmentCount: number;
}

export function DeskSidebar({
  clinicName,
  role,
  waitingConversationCount,
  newAppointmentCount,
}: DeskSidebarProps) {
  const translate = useTranslations('admin.navigation');
  const pathname = usePathname();
  const currentLinkRef = useRef<HTMLAnchorElement>(null);

  // On a phone the menu is one long row: show the part with the open page
  useEffect(() => {
    currentLinkRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  const counters: Partial<Record<(typeof navigationItems)[number]['labelKey'], number>> = {
    conversations: waitingConversationCount,
    appointments: newAppointmentCount,
  };

  // Only hides the links: the pages check the rights themselves
  const visibleScopes = {
    clinic: clinicName !== undefined,
    clinicManager: clinicName !== undefined && role !== 'operator',
    staffManager: role !== 'operator',
    platform: role === 'platformAdministrator',
    everybody: true,
  };
  const visibleItems = navigationItems.filter(({ scope }) => visibleScopes[scope]);

  return (
    <aside className="flex shrink-0 flex-col border-line bg-surface max-lg:border-b lg:w-62 lg:border-e">
      <div className="flex items-center gap-2 px-4 py-3 lg:py-3.5">
        <ToothPinLogo className="h-7" />
        <span className="heading-tight text-base font-bold">{brand.whatsappDeskName}</span>
        <div className="ms-auto flex lg:hidden">
          <LanguageSwitcher />
          <SignOutButton label={translate('signOut')} isIconOnly />
        </div>
      </div>
      {clinicName && (
        <p className="truncate px-4 pb-2 font-semibold text-muted">
          <bdi>{clinicName}</bdi>
        </p>
      )}
      <nav aria-label={translate('label')} className="flex-1 max-lg:overflow-x-auto">
        <ul className="flex gap-0.5 px-2 max-lg:pb-2 lg:flex-col">
          {visibleItems.map(({ href, labelKey, Icon }) => {
            const isCurrent = href === '/admin' ? pathname === href : `${pathname}/`.startsWith(`${href}/`);
            const counter = counters[labelKey] ?? 0;
            return (
              <li key={href}>
                <Link
                  ref={isCurrent ? currentLinkRef : undefined}
                  href={href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={clsx(
                    'flex min-h-11 items-center gap-2.5 lg:min-h-9 rounded-lg px-3 whitespace-nowrap',
                    isCurrent ? 'bg-brand font-semibold text-white' : 'hover:bg-brand-soft',
                  )}
                >
                  <Icon className="size-4.5 shrink-0" aria-hidden="true" />
                  {translate(labelKey)}
                  {counter > 0 && (
                    <span className="ms-auto flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-star px-1.5 text-xs font-bold text-ink">
                      {counter}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="flex items-center justify-between border-t border-line p-2 max-lg:hidden">
        <LanguageSwitcher />
        <SignOutButton label={translate('signOut')} />
      </div>
    </aside>
  );
}

function SignOutButton({ label, isIconOnly = false }: { label: string; isIconOnly?: boolean }) {
  return (
    <form action={signOut}>
      <button type="submit" className="flex min-h-11 items-center gap-2 lg:min-h-9 rounded-lg px-3 hover:bg-brand-soft">
        <LogOut className="size-4.5 rtl:rotate-180" aria-hidden="true" />
        <span className={clsx(isIconOnly && 'sr-only')}>{label}</span>
      </button>
    </form>
  );
}
