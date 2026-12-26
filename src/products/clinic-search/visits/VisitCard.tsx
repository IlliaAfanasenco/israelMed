'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import type { Appointment, AppointmentStatus } from '@/core/appointments/appointment.types';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Badge, type BadgeTone } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { cancelAppointment } from '../booking/booking-actions';
import { VisitMoment } from '../booking/VisitMoment';

const statusTones: Record<AppointmentStatus, BadgeTone> = {
  new: 'brand',
  confirmed: 'success',
  declined: 'danger',
  cancelled: 'neutral',
};

interface VisitCardProps {
  /** Only the fields shown on the card: phone numbers are not sent to the browser. */
  appointment: Pick<Appointment, 'id' | 'treatmentId' | 'visitDate' | 'visitTime' | 'status'>;
  clinic: Clinic;
  canCancel: boolean;
}

export function VisitCard({ appointment, clinic, canCancel }: VisitCardProps) {
  const translate = useTranslations();
  const locale = useLocale();
  const [isCancelling, startCancelling] = useTransition();

  function handleCancel() {
    if (!window.confirm(translate('visits.cancelQuestion'))) return;
    startCancelling(() => cancelAppointment(appointment.id));
  }

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-line p-3 sm:flex-row sm:items-center">
      <Image
        src={clinic.photoUrl}
        alt=""
        width={160}
        height={120}
        className="h-28 w-full rounded-lg object-cover sm:h-20 sm:w-28"
      />
      <div className="flex-1">
        <Badge tone={statusTones[appointment.status]}>{translate(`appointmentStatuses.${appointment.status}`)}</Badge>
        <h2 className="mt-1.5 text-base font-bold">
          <VisitMoment date={appointment.visitDate} time={appointment.visitTime} />
        </h2>
        <p>
          {clinic.name} · {translate(`treatments.${appointment.treatmentId}`)}
        </p>
        <p className="text-muted">{clinic.address[locale]}</p>
      </div>
      {canCancel && (
        <Button variant="danger" onClick={handleCancel} disabled={isCancelling}>
          {translate('visits.cancel')}
        </Button>
      )}
    </article>
  );
}
