import type { Clinic } from '@/core/clinics/clinic.types';
import { getWeekday } from '@/core/time/israel-time';
import { isWithinHours } from './appointment-slots';
import type { Appointment } from './appointment.types';

export interface VisitConflict {
  appointment: Appointment;
  reason: 'outsideHours' | 'treatmentRemoved';
}

/** Visits booked earlier that no longer fit the hours or the treatments of the clinic. They are never cancelled by themselves. */
export function findVisitConflicts(
  clinic: Pick<Clinic, 'weeklyHours' | 'treatments'>,
  futureVisits: Appointment[],
): VisitConflict[] {
  return futureVisits.flatMap((appointment): VisitConflict[] => {
    const dayHours = clinic.weeklyHours[getWeekday(appointment.visitDate)];
    if (!dayHours || !isWithinHours(dayHours, appointment.visitTime)) return [{ appointment, reason: 'outsideHours' }];
    if (!clinic.treatments.includes(appointment.treatmentId)) return [{ appointment, reason: 'treatmentRemoved' }];
    return [];
  });
}
