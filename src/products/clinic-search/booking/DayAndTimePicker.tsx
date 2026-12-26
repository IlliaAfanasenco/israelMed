'use client';

import clsx from 'clsx';
import { useFormatter, useTranslations } from 'next-intl';
import type { BookableDay } from '@/core/appointments/appointment-slots';
import { calendarDateToUtc, type CalendarDate, type ClockTime } from '@/core/time/israel-time';

interface DayAndTimePickerProps {
  /** `null` while the schedule is loading. */
  days: BookableDay[] | null;
  visitDate: CalendarDate | null;
  visitTime: ClockTime | null;
  onDateChange: (date: CalendarDate) => void;
  onTimeChange: (time: ClockTime) => void;
}

function getChoiceClasses(isChosen: boolean): string {
  return clsx(
    'rounded-lg border transition-colors disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-muted disabled:line-through',
    isChosen ? 'border-brand bg-brand font-semibold text-white' : 'border-field hover:border-brand',
  );
}

export function DayAndTimePicker({ days, visitDate, visitTime, onDateChange, onTimeChange }: DayAndTimePickerProps) {
  const translate = useTranslations('booking');
  const format = useFormatter();

  if (!days) return <div role="status" aria-label={translate('loadingSchedule')} className="h-56 animate-pulse rounded-lg bg-surface" />;

  const chosenDay = days.find((day) => day.date === visitDate);

  return (
    <>
      <fieldset>
        <legend className="mb-2 font-semibold">{translate('chooseDay')}</legend>
        <div className="grid grid-cols-5 gap-1.5">
          {days.map(({ date }) => (
            <button
              key={date}
              type="button"
              aria-pressed={date === visitDate}
              onClick={() => onDateChange(date)}
              className={clsx(getChoiceClasses(date === visitDate), 'flex min-h-12 flex-col items-center justify-center text-sm')}
            >
              <span>{format.dateTime(calendarDateToUtc(date), { weekday: 'short', timeZone: 'UTC' })}</span>
              <span className="whitespace-nowrap">
                {format.dateTime(calendarDateToUtc(date), { day: 'numeric', month: 'short', timeZone: 'UTC' })}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 flex w-full items-baseline justify-between font-semibold">
          {translate('chooseTime')}
          <span className="text-sm font-normal text-muted">{translate('israelTime')}</span>
        </legend>
        <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-6">
          {chosenDay?.slots.map(({ time, isAvailable }) => (
            <button
              key={time}
              type="button"
              aria-pressed={time === visitTime}
              disabled={!isAvailable}
              onClick={() => onTimeChange(time)}
              className={clsx(getChoiceClasses(time === visitTime), 'min-h-11 text-sm lg:min-h-8')}
            >
              {time}
            </button>
          ))}
        </div>
      </fieldset>
    </>
  );
}
