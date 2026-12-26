import type { Locale } from '@/i18n/routing';
import type { TreatmentId } from '@/core/clinics/clinic.types';
import type { CalendarDate, ClockTime } from '@/core/time/israel-time';

export const appointmentStatuses = ['new', 'confirmed', 'declined', 'cancelled'] as const;
export type AppointmentStatus = (typeof appointmentStatuses)[number];

export interface Appointment {
  id: string;
  clinicId: string;
  patientSessionId: string;
  patientName: string;
  patientPhone: string;
  patientLocale: Locale;
  treatmentId: TreatmentId;
  visitDate: CalendarDate;
  visitTime: ClockTime;
  hasWhatsappConsent: boolean;
  status: AppointmentStatus;
  createdAt: Date;
}

export type NewAppointment = Omit<Appointment, 'id' | 'status' | 'createdAt'>;
