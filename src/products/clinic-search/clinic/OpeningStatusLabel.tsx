import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import type { OpeningStatus } from '@/core/clinics/opening-hours';

export function OpeningStatusLabel({ status }: { status: OpeningStatus }) {
  const translate = useTranslations();

  function getText(): string {
    if (status.isOpen) return translate('openingStatus.openUntil', { time: status.closesAt });
    if (!status.nextOpening) return translate('openingStatus.closed');

    const { isToday, weekday, opensAt } = status.nextOpening;
    return isToday
      ? translate('openingStatus.opensToday', { time: opensAt })
      : translate('openingStatus.opensOn', { weekday: translate(`weekdaysShort.${weekday}`), time: opensAt });
  }

  return (
    <span className={clsx('inline-flex items-center gap-2', status.isOpen ? 'text-success' : 'text-muted')}>
      <span className="size-2 shrink-0 rounded-full bg-current opacity-80" aria-hidden="true" />
      {getText()}
    </span>
  );
}
