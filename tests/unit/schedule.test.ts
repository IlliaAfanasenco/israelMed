import { describe, expect, it } from 'vitest';
import { getBookableDays, isSlotAvailable } from '@/core/appointments/appointment-slots';
import { createWeeklyHours, getOpeningStatus } from '@/core/clinics/opening-hours';

const weeklyHours = createWeeklyHours({
  sundayToThursday: { opensAt: '09:00', closesAt: '18:00' },
  friday: { opensAt: '09:00', closesAt: '13:00' },
});

// Israel is UTC+2 in winter and UTC+3 in summer
const thursdayEvening = new Date('2026-12-17T17:03:00Z');

describe('getOpeningStatus', () => {
  it('uses Israel time in winter and in summer', () => {
    expect(getOpeningStatus(weeklyHours, new Date('2026-12-17T15:59:00Z'))).toEqual({ isOpen: true, closesAt: '18:00' });
    expect(getOpeningStatus(weeklyHours, new Date('2026-12-17T16:00:00Z')).isOpen).toBe(false);
    expect(getOpeningStatus(weeklyHours, new Date('2026-07-16T15:00:00Z')).isOpen).toBe(false);
  });

  it('skips Saturday when looking for the next opening', () => {
    const fridayAfternoon = new Date('2026-12-18T12:00:00Z');
    expect(getOpeningStatus(weeklyHours, fridayAfternoon)).toEqual({
      isOpen: false,
      nextOpening: { weekday: 'sunday', opensAt: '09:00', isToday: false },
    });
  });
});

describe('getBookableDays', () => {
  it('offers the next five working days, as in the original project', () => {
    const dates = getBookableDays(weeklyHours, [], thursdayEvening).map((day) => day.date);
    expect(dates).toEqual(['2026-12-18', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']);
  });

  it('keeps the last slot inside the opening hours and blocks occupied slots', () => {
    const days = getBookableDays(weeklyHours, [{ visitDate: '2026-12-18', visitTime: '10:00' }], thursdayEvening);
    expect(days[0]?.slots.at(-1)?.time).toBe('12:30');
    expect(isSlotAvailable(days, '2026-12-18', '10:00')).toBe(false);
    expect(isSlotAvailable(days, '2026-12-18', '10:30')).toBe(true);
    expect(isSlotAvailable(days, '2026-12-19', '10:30')).toBe(false);
  });
});
