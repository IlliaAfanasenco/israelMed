import { beerShevaClinics } from './catalog/beer-sheva-clinics';
import { haifaClinics } from './catalog/haifa-clinics';
import { jerusalemClinics } from './catalog/jerusalem-clinics';
import { netanyaClinics } from './catalog/netanya-clinics';
import { telAvivClinics } from './catalog/tel-aviv-clinics';
import type { Clinic } from './clinic.types';

/**
 * Fictional demo clinics, in the order used by the "Recommended" sorting.
 * To move clinics to the database, change only the functions below: they are already asynchronous.
 */
const demoClinics: Clinic[] = [
  ...telAvivClinics,
  ...jerusalemClinics,
  ...haifaClinics,
  ...netanyaClinics,
  ...beerShevaClinics,
];

export async function getAllClinics(): Promise<Clinic[]> {
  return demoClinics;
}

export async function findClinicById(clinicId: string): Promise<Clinic | undefined> {
  return demoClinics.find((clinic) => clinic.id === clinicId);
}
