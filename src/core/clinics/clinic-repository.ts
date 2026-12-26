import 'server-only';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { clinics } from '@/core/database/schema';
import type { Clinic } from './clinic.types';

function toClinic(row: typeof clinics.$inferSelect): Clinic {
  return {
    id: row.id,
    name: row.name,
    cityId: row.cityId,
    address: row.address,
    location: { latitude: row.latitude, longitude: row.longitude },
    rating: row.rating,
    reviewCount: row.reviewCount,
    photoUrl: row.photoUrl,
    treatments: row.treatments,
    healthFunds: row.healthFunds,
    languages: row.languages,
    weeklyHours: row.weeklyHours,
    isPublished: row.isPublished,
  };
}

/** What patients can find and book, in the order used by the "Recommended" sorting. */
export async function getPublishedClinics(): Promise<Clinic[]> {
  const rows = await database.select().from(clinics).where(eq(clinics.isPublished, true)).orderBy(asc(clinics.sortOrder));
  return rows.map(toClinic);
}

export async function findPublishedClinic(clinicId: string): Promise<Clinic | undefined> {
  const [row] = await database
    .select()
    .from(clinics)
    .where(and(eq(clinics.id, clinicId), eq(clinics.isPublished, true)));
  return row && toClinic(row);
}

/** Every clinic, for the platform administrator's list. */
export async function getClinicsForPlatform() {
  return database
    .select({
      id: clinics.id,
      name: clinics.name,
      cityId: clinics.cityId,
      isDemo: clinics.isDemo,
      isPublished: clinics.isPublished,
    })
    .from(clinics)
    .orderBy(asc(clinics.sortOrder));
}

/** Also finds unpublished clinics: for the staff, and for visits that are already booked. */
export async function getClinicsByIds(clinicIds: string[]): Promise<Clinic[]> {
  if (clinicIds.length === 0) return [];
  const rows = await database.select().from(clinics).where(inArray(clinics.id, clinicIds));
  return rows.map(toClinic);
}

export type EditableClinicFields = Pick<
  Clinic,
  'weeklyHours' | 'treatments' | 'healthFunds' | 'languages' | 'photoUrl' | 'isPublished'
>;

export async function updateClinic(clinicId: string, changes: Partial<EditableClinicFields>): Promise<void> {
  await database.update(clinics).set(changes).where(eq(clinics.id, clinicId));
}
