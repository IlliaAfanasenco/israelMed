import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { beforeAll, describe, expect, it } from 'vitest';
import { createAppointment, getPatientAppointments } from '@/core/appointments/appointment-repository';
import { findPublishedClinic, getClinicsByIds, getPublishedClinics } from '@/core/clinics/clinic-repository';
import { database } from '@/core/database/client';
import { clinics } from '@/core/database/schema';
import { getClinicSchedule, requestAppointment } from '@/products/clinic-search/booking/booking-actions';

const clinicId = 'palm-dental-center';
const booking = { clinicId, treatmentId: 'cleaning', visitDate: '2026-12-30', visitTime: '10:00', patientName: 'Dana' } as const;

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await createAppointment({
    ...booking,
    patientSessionId: 'session',
    patientPhone: '972500000001',
    patientLocale: 'he',
    hasWhatsappConsent: true,
  });
  await database.update(clinics).set({ isPublished: false }).where(eq(clinics.id, clinicId));
});

describe('an unpublished clinic', () => {
  it('disappears from the search and has no page', async () => {
    expect((await getPublishedClinics()).some((clinic) => clinic.id === clinicId)).toBe(false);
    expect(await findPublishedClinic(clinicId)).toBeUndefined();
  });

  it('cannot be booked, even with a direct request', async () => {
    expect(await getClinicSchedule(clinicId)).toEqual([]);
    const result = await requestAppointment({ ...booking, patientPhone: '050-000-0002', hasWhatsappConsent: false });
    expect(result).toEqual({ isSuccess: false, error: 'invalidData' });
  });

  it('keeps the visits of its patients', async () => {
    expect(await getPatientAppointments('session')).toHaveLength(1);
    expect(await getClinicsByIds([clinicId])).toMatchObject([{ id: clinicId, name: 'Palm Dental Center' }]);
  });
});
