import type { DayHours, WeeklyHours } from '@/core/clinics/clinic.types';
import {
  addDays,
  clockTimeToMinutes,
  getIsraelClock,
  getWeekday,
  minutesToClockTime,
  type CalendarDate,
  type ClockTime,
} from '@/core/time/israel-time';

const SLOT_LENGTH_IN_MINUTES = 30;
const NUMBER_OF_BOOKABLE_DAYS = 5;

export interface TimeSlot {
  time: ClockTime;
  isAvailable: boolean;
}

export interface BookableDay {
  date: CalendarDate;
  slots: TimeSlot[];
}

export interface OccupiedSlot {
  visitDate: CalendarDate;
  visitTime: ClockTime;
}

/** The nearest working days, starting tomorrow, with half-hour slots inside the opening hours. */
export function getBookableDays(
  weeklyHours: WeeklyHours,
  occupiedSlots: OccupiedSlot[],
  moment: Date,
): BookableDay[] {
  const occupiedKeys = new Set(occupiedSlots.map((slot) => `${slot.visitDate} ${slot.visitTime}`));
  const today = getIsraelClock(moment).date;
  const bookableDays: BookableDay[] = [];

  for (let daysAhead = 1; daysAhead <= 14 && bookableDays.length < NUMBER_OF_BOOKABLE_DAYS; daysAhead += 1) {
    const date = addDays(today, daysAhead);
    const hours = weeklyHours[getWeekday(date)];
    if (!hours) continue;

    const slots: TimeSlot[] = [];
    const lastStart = clockTimeToMinutes(hours.closesAt) - SLOT_LENGTH_IN_MINUTES;
    for (
      let minutes = clockTimeToMinutes(hours.opensAt);
      minutes <= lastStart;
      minutes += SLOT_LENGTH_IN_MINUTES
    ) {
      const time = minutesToClockTime(minutes);
      slots.push({ time, isAvailable: !occupiedKeys.has(`${date} ${time}`) });
    }
    bookableDays.push({ date, slots });
  }

  return bookableDays;
}

/** True when a whole visit fits between the opening and the closing. */
export function isWithinHours(hours: DayHours, visitTime: ClockTime): boolean {
  const visitStart = clockTimeToMinutes(visitTime);
  return (
    visitStart >= clockTimeToMinutes(hours.opensAt) &&
    visitStart + SLOT_LENGTH_IN_MINUTES <= clockTimeToMinutes(hours.closesAt)
  );
}

export function isSlotAvailable(days: BookableDay[], date: CalendarDate, time: ClockTime): boolean {
  const day = days.find((bookableDay) => bookableDay.date === date);
  return day?.slots.some((slot) => slot.time === time && slot.isAvailable) ?? false;
}
