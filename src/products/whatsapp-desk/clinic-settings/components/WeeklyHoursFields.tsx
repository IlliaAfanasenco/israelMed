import { useTranslations } from 'next-intl';
import type { DayHours, WeeklyHours } from '@/core/clinics/clinic.types';
import { minutesToClockTime, weekdays } from '@/core/time/israel-time';
import { SelectField } from '@/ui/SelectField';
import { ToggleSwitch } from '@/ui/ToggleSwitch';

const halfHours = Array.from({ length: 48 }, (_, index) => minutesToClockTime(index * 30));
const timeOptions = halfHours.map((time) => ({ value: time, label: time }));
const usualHours: DayHours = { opensAt: '09:00', closesAt: '18:00' };

interface WeeklyHoursFieldsProps {
  weeklyHours: WeeklyHours;
  onChange: (weeklyHours: WeeklyHours) => void;
}

export function WeeklyHoursFields({ weeklyHours, onChange }: WeeklyHoursFieldsProps) {
  const translate = useTranslations();

  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{translate('clinic.openingHours')}</legend>
      <ul className="divide-y divide-line">
        {weekdays.map((weekday) => {
          const dayHours = weeklyHours[weekday];
          const weekdayName = translate(`weekdays.${weekday}`);
          const changeDay = (newHours: DayHours | null) => onChange({ ...weeklyHours, [weekday]: newHours });

          return (
            <li key={weekday} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 py-1">
              <ToggleSwitch
                label={weekdayName}
                isOn={dayHours !== null}
                onChange={(isOn) => changeDay(isOn ? usualHours : null)}
              />
              {dayHours ? (
                // Hours are read from left to right in Hebrew as well
                <div dir="ltr" className="flex items-center gap-1.5 max-lg:w-full max-lg:pb-1">
                  <SelectField
                    label={translate('admin.clinicSettings.opensAt', { weekday: weekdayName })}
                    value={dayHours.opensAt}
                    options={timeOptions}
                    onChange={(opensAt) => changeDay({ ...dayHours, opensAt })}
                    className="max-lg:flex-1 lg:w-24"
                  />
                  –
                  <SelectField
                    label={translate('admin.clinicSettings.closesAt', { weekday: weekdayName })}
                    value={dayHours.closesAt}
                    options={timeOptions}
                    onChange={(closesAt) => changeDay({ ...dayHours, closesAt })}
                    className="max-lg:flex-1 lg:w-24"
                  />
                </div>
              ) : (
                <span className="text-muted">{translate('openingStatus.closed')}</span>
              )}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
