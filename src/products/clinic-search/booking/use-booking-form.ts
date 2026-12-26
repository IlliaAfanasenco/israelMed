'use client';

import { useEffect, useState, useTransition } from 'react';
import type { BookableDay } from '@/core/appointments/appointment-slots';
import type { Clinic, TreatmentId } from '@/core/clinics/clinic.types';
import type { CalendarDate, ClockTime } from '@/core/time/israel-time';
import { getClinicSchedule, requestAppointment, type BookingError } from './booking-actions';

export type BookingFormError = BookingError | 'connection';
/** First what and when, then who. */
export type BookingStep = 'visit' | 'contact';

function getFirstFreeTime(day: BookableDay | undefined): ClockTime | null {
  return day?.slots.find((slot) => slot.isAvailable)?.time ?? null;
}

/** All state and server calls of the appointment form. */
export function useBookingForm(clinic: Clinic) {
  const [step, setStep] = useState<BookingStep>('visit');
  const [days, setDays] = useState<BookableDay[] | null>(null);
  const [treatmentId, setTreatmentId] = useState<TreatmentId>(clinic.treatments[0]!);
  const [visitDate, setVisitDate] = useState<CalendarDate | null>(null);
  const [visitTime, setVisitTime] = useState<ClockTime | null>(null);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [hasWhatsappConsent, setHasWhatsappConsent] = useState(false);
  const [error, setError] = useState<BookingFormError | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSubmitting, startSubmitting] = useTransition();

  function applySchedule(schedule: BookableDay[]) {
    const firstFreeDay = schedule.find((day) => getFirstFreeTime(day) !== null);
    setDays(schedule);
    setVisitDate(firstFreeDay?.date ?? null);
    setVisitTime(getFirstFreeTime(firstFreeDay));
  }

  useEffect(() => {
    let isActive = true;
    getClinicSchedule(clinic.id)
      .then((schedule) => isActive && applySchedule(schedule))
      .catch(() => isActive && setError('connection'));
    return () => {
      isActive = false;
    };
  }, [clinic.id]);

  function chooseDate(date: CalendarDate) {
    setVisitDate(date);
    const slots = days?.find((day) => day.date === date)?.slots ?? [];
    const isCurrentTimeFree = slots.some((slot) => slot.time === visitTime && slot.isAvailable);
    if (!isCurrentTimeFree) setVisitTime(slots.find((slot) => slot.isAvailable)?.time ?? null);
  }

  function goToStep(nextStep: BookingStep) {
    setError(null);
    setStep(nextStep);
  }

  function submit() {
    if (!visitDate || !visitTime) return;
    setError(null);

    startSubmitting(async () => {
      try {
        const result = await requestAppointment({
          clinicId: clinic.id,
          treatmentId,
          visitDate,
          visitTime,
          patientName,
          patientPhone,
          hasWhatsappConsent,
        });
        if (result.isSuccess) {
          setIsSaved(true);
          return;
        }
        setError(result.error);
        if (result.error === 'slotTaken') {
          setStep('visit');
          applySchedule(await getClinicSchedule(clinic.id));
        }
      } catch {
        setError('connection');
      }
    });
  }

  return {
    step,
    goToStep,
    days,
    treatmentId,
    setTreatmentId,
    visitDate,
    chooseDate,
    visitTime,
    setVisitTime,
    patientName,
    setPatientName,
    patientPhone,
    setPatientPhone,
    hasWhatsappConsent,
    setHasWhatsappConsent,
    error,
    isSaved,
    isSubmitting,
    submit,
  };
}

export type BookingForm = ReturnType<typeof useBookingForm>;
