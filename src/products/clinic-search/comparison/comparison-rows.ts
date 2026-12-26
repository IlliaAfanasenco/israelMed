import type { Clinic } from '@/core/clinics/clinic.types';

export interface ComparisonRow {
  id: string;
  label: string;
  isOffered: (clinic: Clinic) => boolean;
}

/** True when some of the clinics offer it and some do not. */
export function hasDifference(row: ComparisonRow, clinics: Clinic[]): boolean {
  return clinics.some((clinic) => row.isOffered(clinic) !== row.isOffered(clinics[0]!));
}
