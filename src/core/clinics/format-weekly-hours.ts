import { weekdays } from '@/core/time/israel-time';
import type { Locale } from '@/i18n/routing';
import type { WeeklyHours } from './clinic.types';

/** 4 January 1970 was a Sunday. */
const getWeekdayName = (dayIndex: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(1970, 0, 4 + dayIndex)));

/** "Sunday–Thursday 08:00–20:00, Friday 08:00–13:00": days in a row with the same hours are joined. */
export function formatWeeklyHours(weeklyHours: WeeklyHours, locale: Locale): string {
  const groups: { firstDay: number; lastDay: number; hours: string }[] = [];
  weekdays.forEach((weekday, dayIndex) => {
    const dayHours = weeklyHours[weekday];
    if (!dayHours) return;

    const hours = `${dayHours.opensAt}–${dayHours.closesAt}`;
    const previousGroup = groups.at(-1);
    if (previousGroup?.hours === hours && previousGroup.lastDay === dayIndex - 1) previousGroup.lastDay = dayIndex;
    else groups.push({ firstDay: dayIndex, lastDay: dayIndex, hours });
  });

  return groups
    .map(({ firstDay, lastDay, hours }) => {
      const days = firstDay === lastDay ? [firstDay] : [firstDay, lastDay];
      return `${days.map((day) => getWeekdayName(day, locale)).join('–')} ${hours}`;
    })
    .join(', ');
}
