import 'server-only';
import { and, asc, count, desc, eq, gte, inArray } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { appointments } from '@/core/database/schema';
import type { CalendarDate } from '@/core/time/israel-time';
import type { OccupiedSlot } from './appointment-slots';
import type { Appointment, AppointmentStatus, NewAppointment } from './appointment.types';

/** A slot stays occupied while a request is waiting for an answer or is confirmed. */
const activeStatuses: AppointmentStatus[] = ['new', 'confirmed'];

/** Returns null when somebody has already taken the slot. */
export async function createAppointment(newAppointment: NewAppointment): Promise<Appointment | null> {
  const [appointment] = await database
    .insert(appointments)
    .values({ ...newAppointment, id: crypto.randomUUID(), status: 'new', createdAt: new Date() })
    .onConflictDoNothing()
    .returning();
  return appointment ?? null;
}

export async function getOccupiedSlots(clinicId: string, fromDate: CalendarDate): Promise<OccupiedSlot[]> {
  return database
    .select({ visitDate: appointments.visitDate, visitTime: appointments.visitTime })
    .from(appointments)
    .where(
      and(
        eq(appointments.clinicId, clinicId),
        gte(appointments.visitDate, fromDate),
        inArray(appointments.status, activeStatuses),
      ),
    );
}

export async function getPatientAppointments(patientSessionId: string): Promise<Appointment[]> {
  return database
    .select()
    .from(appointments)
    .where(eq(appointments.patientSessionId, patientSessionId))
    .orderBy(asc(appointments.visitDate), asc(appointments.visitTime));
}

export async function countUpcomingPatientAppointments(
  patientSessionId: string,
  fromDate: CalendarDate,
): Promise<number> {
  const [result] = await database
    .select({ total: count() })
    .from(appointments)
    .where(
      and(
        eq(appointments.patientSessionId, patientSessionId),
        gte(appointments.visitDate, fromDate),
        inArray(appointments.status, activeStatuses),
      ),
    );
  return result?.total ?? 0;
}

export async function getAppointmentsByStatus(status?: AppointmentStatus): Promise<Appointment[]> {
  return database
    .select()
    .from(appointments)
    .where(status ? eq(appointments.status, status) : undefined)
    .orderBy(desc(appointments.createdAt))
    .limit(200);
}

export async function countAppointmentsByStatus(status: AppointmentStatus): Promise<number> {
  return database.$count(appointments, eq(appointments.status, status));
}

/** Changes the status only when the current one allows it. Returns null if nothing was changed. */
export async function changeAppointmentStatus(change: {
  appointmentId: string;
  allowedFrom: AppointmentStatus[];
  newStatus: AppointmentStatus;
  patientSessionId?: string;
}): Promise<Appointment | null> {
  const [appointment] = await database
    .update(appointments)
    .set({ status: change.newStatus })
    .where(
      and(
        eq(appointments.id, change.appointmentId),
        inArray(appointments.status, change.allowedFrom),
        change.patientSessionId ? eq(appointments.patientSessionId, change.patientSessionId) : undefined,
      ),
    )
    .returning();
  return appointment ?? null;
}
