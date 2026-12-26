'use client';

import { CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import type { BookingForm } from './use-booking-form';
import { VisitMoment } from './VisitMoment';

/** Step 2: the chosen visit, the patient's name, phone number and consent. */
export function BookingContactStep({ form }: { form: BookingForm }) {
  const translate = useTranslations();

  return (
    <>
      {form.visitDate && form.visitTime && (
        <div className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2">
          <CalendarDays className="size-5 shrink-0" aria-hidden="true" />
          <p>
            <strong className="block">
              <VisitMoment date={form.visitDate} time={form.visitTime} />
            </strong>
            {translate(`treatments.${form.treatmentId}`)}
          </p>
        </div>
      )}
      <TextField
        label={translate('booking.patientName')}
        value={form.patientName}
        onChange={(event) => form.setPatientName(event.target.value)}
        autoComplete="name"
        minLength={2}
        maxLength={80}
        required
      />
      <TextField
        label={translate('booking.patientPhone')}
        value={form.patientPhone}
        onChange={(event) => form.setPatientPhone(event.target.value)}
        type="tel"
        autoComplete="tel"
        placeholder="050-123-4567"
        dir="ltr"
        required
      />
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 lg:min-h-9">
        <input
          type="checkbox"
          checked={form.hasWhatsappConsent}
          onChange={(event) => form.setHasWhatsappConsent(event.target.checked)}
          className="size-4 shrink-0 accent-brand"
        />
        {translate('booking.whatsappConsent')}
      </label>
      <Notice>{translate('booking.demoNotice')}</Notice>
    </>
  );
}
