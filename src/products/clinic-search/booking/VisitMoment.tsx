import { useFormatter } from 'next-intl';
import { calendarDateToUtc, type CalendarDate, type ClockTime } from '@/core/time/israel-time';

/** "Mon, Dec 21 · 12:00" */
export function VisitMoment({ date, time }: { date: CalendarDate; time: ClockTime }) {
  const format = useFormatter();
  const dateText = format.dateTime(calendarDateToUtc(date), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <span>
      {dateText} · <bdi>{time}</bdi>
    </span>
  );
}
