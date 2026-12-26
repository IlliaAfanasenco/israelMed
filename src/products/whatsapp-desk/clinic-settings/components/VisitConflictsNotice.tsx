import { TriangleAlert } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import type { VisitConflict } from '@/core/appointments/visit-conflicts';
import { calendarDateToUtc } from '@/core/time/israel-time';
import { Link } from '@/i18n/navigation';
import { getButtonClasses } from '@/ui/button-styles';

export function VisitConflictsNotice({ conflicts }: { conflicts: VisitConflict[] }) {
  const translate = useTranslations();
  const format = useFormatter();
  if (conflicts.length === 0) return null;

  return (
    <section role="alert" className="rounded-xl bg-warning-soft p-4">
      <h2 className="flex items-center gap-2 font-bold text-warning">
        <TriangleAlert className="size-5 shrink-0" aria-hidden="true" />
        {translate('admin.clinicSettings.conflicts', { count: conflicts.length })}
      </h2>
      <p className="mt-1">{translate('admin.clinicSettings.conflictsHint')}</p>
      <ul className="my-2 flex flex-col gap-1">
        {conflicts.map(({ appointment, reason }) => (
          <li key={appointment.id}>
            <strong>
              {format.dateTime(calendarDateToUtc(appointment.visitDate), {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                timeZone: 'UTC',
              })}
              {' · '}
              <bdi>{appointment.visitTime}</bdi>
            </strong>
            {' · '}
            <bdi>{appointment.patientName}</bdi>
            {' · '}
            {translate(`treatments.${appointment.treatmentId}`)}
            {' · '}
            {translate(`admin.clinicSettings.conflictReasons.${reason}`)}
          </li>
        ))}
      </ul>
      <Link href="/admin/appointments" className={getButtonClasses('outline')}>
        {translate('admin.clinicSettings.openAppointments')}
      </Link>
    </section>
  );
}
