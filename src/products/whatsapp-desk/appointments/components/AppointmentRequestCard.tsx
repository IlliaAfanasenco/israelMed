'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import type { Appointment, AppointmentStatus } from '@/core/appointments/appointment.types';
import { formatPhoneNumber } from '@/core/phone/phone-number';
import { calendarDateToUtc } from '@/core/time/israel-time';
import { Badge, type BadgeTone } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { answerAppointmentRequest, type DecisionResult } from '../appointment-actions';

const statusTones: Record<AppointmentStatus, BadgeTone> = {
  new: 'warning',
  confirmed: 'success',
  declined: 'danger',
  cancelled: 'neutral',
};

interface AppointmentRequestCardProps {
  appointment: Appointment;
  clinicName: string;
}

export function AppointmentRequestCard({ appointment, clinicName }: AppointmentRequestCardProps) {
  const translate = useTranslations();
  const format = useFormatter();
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [isPending, startAnswering] = useTransition();

  function answer(decision: 'confirmed' | 'declined') {
    startAnswering(async () => setResult(await answerAppointmentRequest(appointment.id, decision)));
  }

  const canConfirm = appointment.status === 'new';
  const canDecline = appointment.status === 'new' || appointment.status === 'confirmed';

  return (
    <article className="flex flex-wrap items-center gap-4 rounded-xl border border-line p-4">
      <div className="min-w-0 flex-1 basis-72">
        <h2 className="flex flex-wrap items-center gap-2 font-bold">
          <span>
            {format.dateTime(calendarDateToUtc(appointment.visitDate), {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              timeZone: 'UTC',
            })}
            {' · '}
            <bdi>{appointment.visitTime}</bdi>
          </span>
          <Badge tone={statusTones[appointment.status]}>{translate(`appointmentStatuses.${appointment.status}`)}</Badge>
        </h2>
        <p>
          {clinicName} · {translate(`treatments.${appointment.treatmentId}`)}
        </p>
        <p className="text-muted">
          <bdi>{appointment.patientName}</bdi> · <bdi dir="ltr">{formatPhoneNumber(appointment.patientPhone)}</bdi>
        </p>
        <p className="text-sm text-muted">
          {translate(appointment.hasWhatsappConsent ? 'admin.appointments.hasConsent' : 'admin.appointments.noConsent')}
        </p>
        {result && (
          <p role="status" className="mt-1 text-sm font-semibold">
            {translate(`admin.appointments.results.${result}`)}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        {canConfirm && (
          <Button disabled={isPending} onClick={() => answer('confirmed')}>
            {translate('admin.appointments.confirm')}
          </Button>
        )}
        {canDecline && (
          <Button variant="danger" disabled={isPending} onClick={() => answer('declined')}>
            {translate('admin.appointments.decline')}
          </Button>
        )}
      </div>
    </article>
  );
}
