'use server';

import { getLocale } from 'next-intl/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  changeAppointmentStatus,
  countUpcomingPatientAppointments,
  createAppointment,
  getOccupiedSlots,
} from '@/core/appointments/appointment-repository';
import { getBookableDays, isSlotAvailable, type BookableDay } from '@/core/appointments/appointment-slots';
import { findPublishedClinic } from '@/core/clinics/clinic-repository';
import { treatmentIds, type Clinic } from '@/core/clinics/clinic.types';
import { normalizePhoneNumber } from '@/core/phone/phone-number';
import { getIsraelClock } from '@/core/time/israel-time';
import { getOrCreatePatientSessionId, getPatientSessionId } from '../visits/patient-session';

const MAXIMUM_ACTIVE_APPOINTMENTS = 5;

const bookingSchema = z.object({
  clinicId: z.string().max(100),
  treatmentId: z.enum(treatmentIds),
  visitDate: z.iso.date(),
  visitTime: z.string().regex(/^\d{2}:\d{2}$/),
  patientName: z.string().trim().min(2).max(80),
  patientPhone: z.string().max(30),
  hasWhatsappConsent: z.boolean(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingError = 'invalidData' | 'invalidPhone' | 'slotTaken' | 'tooManyRequests';
export type BookingResult = { isSuccess: true } | { isSuccess: false; error: BookingError };

async function loadBookableDays(clinic: Clinic): Promise<BookableDay[]> {
  const now = new Date();
  const occupiedSlots = await getOccupiedSlots(clinic.id, getIsraelClock(now).date);
  return getBookableDays(clinic.weeklyHours, occupiedSlots, now);
}

export async function getClinicSchedule(clinicId: string): Promise<BookableDay[]> {
  const clinic = await findPublishedClinic(clinicId);
  return clinic ? loadBookableDays(clinic) : [];
}

export async function requestAppointment(input: BookingInput): Promise<BookingResult> {
  const parsedInput = bookingSchema.safeParse(input);
  if (!parsedInput.success) return { isSuccess: false, error: 'invalidData' };

  const booking = parsedInput.data;
  const patientPhone = normalizePhoneNumber(booking.patientPhone);
  if (!patientPhone) return { isSuccess: false, error: 'invalidPhone' };

  const clinic = await findPublishedClinic(booking.clinicId);
  if (!clinic?.treatments.includes(booking.treatmentId)) return { isSuccess: false, error: 'invalidData' };

  const bookableDays = await loadBookableDays(clinic);
  if (!isSlotAvailable(bookableDays, booking.visitDate, booking.visitTime)) {
    return { isSuccess: false, error: 'slotTaken' };
  }

  const patientSessionId = await getOrCreatePatientSessionId();
  const activeAppointments = await countUpcomingPatientAppointments(
    patientSessionId,
    getIsraelClock(new Date()).date,
  );
  if (activeAppointments >= MAXIMUM_ACTIVE_APPOINTMENTS) return { isSuccess: false, error: 'tooManyRequests' };

  const appointment = await createAppointment({
    ...booking,
    patientPhone,
    patientSessionId,
    patientLocale: await getLocale(),
  });
  if (!appointment) return { isSuccess: false, error: 'slotTaken' };

  revalidatePath('/', 'layout');
  return { isSuccess: true };
}

export async function cancelAppointment(appointmentId: string): Promise<void> {
  const patientSessionId = await getPatientSessionId();
  if (!patientSessionId) return;

  await changeAppointmentStatus({
    appointmentId: z.uuid().parse(appointmentId),
    allowedFrom: ['new', 'confirmed'],
    newStatus: 'cancelled',
    owner: { patientSessionId },
  });
  revalidatePath('/', 'layout');
}
