export const ISRAEL_TIME_ZONE = 'Asia/Jerusalem';

export const weekdays = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export type Weekday = (typeof weekdays)[number];

/** Calendar date in the form "2026-12-26". */
export type CalendarDate = string;

/** Time of day in the form "09:30". */
export type ClockTime = string;

export interface IsraelClock {
  date: CalendarDate;
  time: ClockTime;
  weekday: Weekday;
}

const israelClockFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: ISRAEL_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** What a wall clock in Israel shows at the given moment. */
export function getIsraelClock(moment: Date): IsraelClock {
  const parts = Object.fromEntries(
    israelClockFormatter.formatToParts(moment).map((part) => [part.type, part.value]),
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return { date, time: `${parts.hour}:${parts.minute}`, weekday: getWeekday(date) };
}

export function getWeekday(date: CalendarDate): Weekday {
  return weekdays[calendarDateToUtc(date).getUTCDay()]!;
}

export function addDays(date: CalendarDate, numberOfDays: number): CalendarDate {
  const result = calendarDateToUtc(date);
  result.setUTCDate(result.getUTCDate() + numberOfDays);
  return result.toISOString().slice(0, 10);
}

/** Midnight UTC of a calendar date. Format the result with `timeZone: 'UTC'`. */
export function calendarDateToUtc(date: CalendarDate): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function clockTimeToMinutes(time: ClockTime): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToClockTime(totalMinutes: number): ClockTime {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}
