import {
  cityIds,
  healthFundIds,
  spokenLanguageIds,
  treatmentIds,
  type CityId,
  type HealthFundId,
  type SpokenLanguageId,
  type TreatmentId,
} from '@/core/clinics/clinic.types';

export const sortOrders = ['recommended', 'distance', 'rating', 'reviews'] as const;
export type SortOrder = (typeof sortOrders)[number];

export const minimumRatings = ['4.7', '4.8', '4.9'] as const;
export type MinimumRating = (typeof minimumRatings)[number];

export interface ClinicFilters {
  searchText: string;
  cityId: CityId;
  treatmentId: TreatmentId | null;
  healthFundId: HealthFundId | null;
  languageId: SpokenLanguageId | null;
  minimumRating: MinimumRating | null;
  isOpenNow: boolean;
  sortOrder: SortOrder;
}

export const defaultFilters: ClinicFilters = {
  searchText: '',
  cityId: 'telAviv',
  treatmentId: null,
  healthFundId: null,
  languageId: null,
  minimumRating: null,
  isOpenNow: false,
  sortOrder: 'recommended',
};

function pickAllowed<Value extends string>(allowedValues: readonly Value[], value: string | null): Value | null {
  return allowedValues.find((allowedValue) => allowedValue === value) ?? null;
}

/** Reads filters from the page address, ignoring anything unknown. */
export function parseFilters(searchParams: URLSearchParams): ClinicFilters {
  return {
    searchText: searchParams.get('search') ?? '',
    cityId: pickAllowed(cityIds, searchParams.get('city')) ?? defaultFilters.cityId,
    treatmentId: pickAllowed(treatmentIds, searchParams.get('treatment')),
    healthFundId: pickAllowed(healthFundIds, searchParams.get('fund')),
    languageId: pickAllowed(spokenLanguageIds, searchParams.get('language')),
    minimumRating: pickAllowed(minimumRatings, searchParams.get('rating')),
    isOpenNow: searchParams.get('open') === 'now',
    sortOrder: pickAllowed(sortOrders, searchParams.get('sort')) ?? defaultFilters.sortOrder,
  };
}

/** The reverse of parseFilters. Default values are left out to keep links short. */
export function serializeFilters(filters: ClinicFilters): string {
  const searchParams = new URLSearchParams();
  if (filters.searchText) searchParams.set('search', filters.searchText);
  if (filters.cityId !== defaultFilters.cityId) searchParams.set('city', filters.cityId);
  if (filters.treatmentId) searchParams.set('treatment', filters.treatmentId);
  if (filters.healthFundId) searchParams.set('fund', filters.healthFundId);
  if (filters.languageId) searchParams.set('language', filters.languageId);
  if (filters.minimumRating) searchParams.set('rating', filters.minimumRating);
  if (filters.isOpenNow) searchParams.set('open', 'now');
  if (filters.sortOrder !== defaultFilters.sortOrder) searchParams.set('sort', filters.sortOrder);
  return searchParams.toString();
}

/** City and sorting always have a value, so they are not counted as applied filters. */
export function countAppliedFilters(filters: ClinicFilters): number {
  return [
    filters.treatmentId,
    filters.healthFundId,
    filters.languageId,
    filters.minimumRating,
    filters.isOpenNow,
  ].filter(Boolean).length;
}
