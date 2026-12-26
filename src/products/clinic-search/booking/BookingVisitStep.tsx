'use client';

import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { SelectField } from '@/ui/SelectField';
import { ToothIcon } from '@/ui/ToothIcon';
import { DayAndTimePicker } from './DayAndTimePicker';
import type { BookingForm } from './use-booking-form';

/** Step 1: the treatment, the day and the time. */
export function BookingVisitStep({ clinic, form }: { clinic: Clinic; form: BookingForm }) {
  const translate = useTranslations();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold" aria-hidden="true">
          {translate('filters.treatment')}
        </span>
        <SelectField
          label={translate('filters.treatment')}
          value={form.treatmentId}
          options={clinic.treatments.map((id) => ({ value: id, label: translate(`treatments.${id}`) }))}
          onChange={form.setTreatmentId}
          icon={<ToothIcon className="size-5" />}
        />
      </div>
      <DayAndTimePicker
        days={form.days}
        visitDate={form.visitDate}
        visitTime={form.visitTime}
        onDateChange={form.chooseDate}
        onTimeChange={form.setVisitTime}
      />
    </>
  );
}
