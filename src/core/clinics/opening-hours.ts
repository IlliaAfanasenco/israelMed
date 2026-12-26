import {
  clockTimeToMinutes,
  getIsraelClock,
  weekdays,
  type ClockTime,
  type Weekday,
} from '@/core/time/israel-time';
import type { DayHours, WeeklyHours } from './clinic.types';

export type OpeningStatus =
  | { isOpen: true; closesAt: ClockTime }
  | { isOpen: false; nextOpening: { weekday: Weekday; opensAt: ClockTime; isToday: boolean } | null };

/** Tells whether a clinic is open right now, and when it closes or opens next. */
export function getOpeningStatus(weeklyHours: WeeklyHours, moment: Date): OpeningStatus {
  const { weekday, time } = getIsraelClock(moment);
  const currentMinutes = clockTimeToMinutes(time);
  const todayHours = weeklyHours[weekday];

  if (todayHours) {
    const opensAtMinutes = clockTimeToMinutes(todayHours.opensAt);
    if (currentMinutes >= opensAtMinutes && currentMinutes < clockTimeToMinutes(todayHours.closesAt)) {
      return { isOpen: true, closesAt: todayHours.closesAt };
    }
    if (currentMinutes < opensAtMinutes) {
      return { isOpen: false, nextOpening: { weekday, opensAt: todayHours.opensAt, isToday: true } };
    }
  }

  const todayIndex = weekdays.indexOf(weekday);
  for (let daysAhead = 1; daysAhead <= 7; daysAhead += 1) {
    const nextWeekday = weekdays[(todayIndex + daysAhead) % 7]!;
    const nextHours = weeklyHours[nextWeekday];
    if (nextHours) {
      return { isOpen: false, nextOpening: { weekday: nextWeekday, opensAt: nextHours.opensAt, isToday: false } };
    }
  }

  return { isOpen: false, nextOpening: null };
}

/** Builds a schedule for the Israeli working week: Sunday to Thursday, a short Friday, Saturday. */
export function createWeeklyHours(schedule: {
  sundayToThursday: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
}): WeeklyHours {
  const { sundayToThursday, friday = null, saturday = null } = schedule;
  return {
    sunday: sundayToThursday,
    monday: sundayToThursday,
    tuesday: sundayToThursday,
    wednesday: sundayToThursday,
    thursday: sundayToThursday,
    friday,
    saturday,
  };
}
