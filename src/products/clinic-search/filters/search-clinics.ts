import type { Clinic, GeoPoint, TreatmentId } from '@/core/clinics/clinic.types';
import { getDistanceInKm } from '@/core/clinics/distance';
import { getOpeningStatus, type OpeningStatus } from '@/core/clinics/opening-hours';
import type { ClinicFilters, SortOrder } from './clinic-filters';

/** A clinic together with everything that depends on the current moment and position. */
export interface ClinicSearchResult {
  clinic: Clinic;
  distanceInKm: number;
  openingStatus: OpeningStatus;
}

interface SearchContext {
  moment: Date;
  startPoint: GeoPoint;
  /** Treatment names in the visitor's language, so the text search understands them. */
  treatmentNames: Record<TreatmentId, string>;
}

export function searchClinics(
  clinics: Clinic[],
  filters: ClinicFilters,
  context: SearchContext,
): ClinicSearchResult[] {
  return clinics
    .filter((clinic) => matchesFilters(clinic, filters) && matchesText(clinic, filters.searchText, context))
    .map((clinic) => describeClinic(clinic, context))
    .filter((result) => !filters.isOpenNow || result.openingStatus.isOpen)
    .sort(resultComparators[filters.sortOrder]);
}

export function describeClinic(
  clinic: Clinic,
  { moment, startPoint }: Pick<SearchContext, 'moment' | 'startPoint'>,
): ClinicSearchResult {
  return {
    clinic,
    distanceInKm: getDistanceInKm(startPoint, clinic.location),
    openingStatus: getOpeningStatus(clinic.weeklyHours, moment),
  };
}

function matchesFilters(clinic: Clinic, filters: ClinicFilters): boolean {
  return (
    clinic.cityId === filters.cityId &&
    (!filters.treatmentId || clinic.treatments.includes(filters.treatmentId)) &&
    (!filters.healthFundId || clinic.healthFunds.includes(filters.healthFundId)) &&
    (!filters.languageId || clinic.languages.includes(filters.languageId)) &&
    (!filters.minimumRating || clinic.rating >= Number(filters.minimumRating))
  );
}

function matchesText(clinic: Clinic, searchText: string, { treatmentNames }: SearchContext): boolean {
  const searchableText = [
    clinic.name,
    ...Object.values(clinic.address),
    ...clinic.treatments.map((treatmentId) => treatmentNames[treatmentId]),
  ]
    .join(' ')
    .toLowerCase();

  return searchText
    .toLowerCase()
    .split(/\s+/)
    .every((word) => searchableText.includes(word));
}

const resultComparators: Record<SortOrder, (first: ClinicSearchResult, second: ClinicSearchResult) => number> = {
  recommended: () => 0,
  distance: (first, second) => first.distanceInKm - second.distanceInKm,
  rating: (first, second) => second.clinic.rating - first.clinic.rating,
  reviews: (first, second) => second.clinic.reviewCount - first.clinic.reviewCount,
};
