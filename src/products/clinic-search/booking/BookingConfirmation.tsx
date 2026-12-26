'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Link } from '@/i18n/navigation';
import { Button } from '@/ui/Button';
import { getButtonClasses } from '@/ui/button-styles';
import { Dialog } from '@/ui/Dialog';
import type { BookingForm } from './use-booking-form';
import { VisitMoment } from './VisitMoment';

interface BookingConfirmationProps {
  clinic: Clinic;
  form: BookingForm;
  onClose: () => void;
}

export function BookingConfirmation({ clinic, form, onClose }: BookingConfirmationProps) {
  const translate = useTranslations();

  return (
    <Dialog
      title={translate('booking.savedTitle')}
      onClose={onClose}
      footer={
        <>
          <Link href="/visits" className={getButtonClasses()}>
            {translate('navigation.visits')}
          </Link>
          <Button variant="soft" onClick={onClose}>
            {translate('booking.backToClinics')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="mb-2 flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <h3 className="font-bold">{clinic.name}</h3>
        <p className="text-muted">{translate(`treatments.${form.treatmentId}`)}</p>
        <p className="text-muted">
          <VisitMoment date={form.visitDate!} time={form.visitTime!} />
        </p>
        <p className="mt-3 text-sm text-muted">{translate('booking.savedDescription')}</p>
      </div>
    </Dialog>
  );
}
