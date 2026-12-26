import { migrate } from 'drizzle-orm/libsql/migrator';
import { describe, expect, it } from 'vitest';
import { cities } from '@/core/clinics/cities';
import { getPublishedClinics } from '@/core/clinics/clinic-repository';
import { cityIds, type TreatmentId } from '@/core/clinics/clinic.types';
import { getDistanceInKm } from '@/core/clinics/distance';
import { database } from '@/core/database/client';
import { defaultFilters, parseFilters, serializeFilters } from '@/products/clinic-search/filters/clinic-filters';
import { searchClinics } from '@/products/clinic-search/filters/search-clinics';

await migrate(database, { migrationsFolder: './drizzle' });
const clinics = await getPublishedClinics();
const context = {
  moment: new Date('2026-12-17T10:00:00Z'),
  startPoint: cities.telAviv.center,
  treatmentNames: { implants: 'Импланты' } as Record<TreatmentId, string>,
};
const search = (changes: Partial<typeof defaultFilters>) =>
  searchClinics(clinics, { ...defaultFilters, ...changes }, context).map(({ clinic }) => clinic.name);

describe('searchClinics', () => {
  it('finds the same clinics as in the original project', () => {
    expect(search({})).toHaveLength(8);
    expect(search({ healthFundId: 'leumit' })).toEqual(['Coastline Dental', 'Nordau Dental Care', 'Palm Dental Center']);
  });

  it('understands clinic names, addresses in any language and translated treatments', () => {
    expect(search({ searchText: 'palm' })).toEqual(['Palm Dental Center']);
    expect(search({ searchText: 'дизенгоф' })).toEqual(['Cedar Dental Studio']);
    expect(search({ searchText: 'импл' })).toHaveLength(3);
  });

  it('hides closed clinics and sorts by distance', () => {
    const onSaturday = { ...context, moment: new Date('2026-12-19T10:00:00Z') };
    expect(searchClinics(clinics, { ...defaultFilters, isOpenNow: true }, onSaturday)).toEqual([]);

    const distances = searchClinics(clinics, { ...defaultFilters, sortOrder: 'distance' }, context).map(
      (result) => result.distanceInKm,
    );
    expect(distances).toEqual([...distances].sort((first, second) => first - second));
  });
});

describe('filters in the page address', () => {
  it('survive a round trip', () => {
    const filters = { ...defaultFilters, cityId: 'haifa', languageId: 'russian', isOpenNow: true } as const;
    expect(parseFilters(new URLSearchParams(serializeFilters(filters)))).toEqual(filters);
  });

  it('ignore unknown values', () => {
    expect(parseFilters(new URLSearchParams('city=paris&fund=none'))).toEqual(defaultFilters);
  });
});

describe('clinic catalog', () => {
  it('has unique ids and places every clinic near its city', () => {
    expect(new Set(clinics.map((clinic) => clinic.id)).size).toBe(clinics.length);
    for (const cityId of cityIds) {
      for (const clinic of clinics.filter((candidate) => candidate.cityId === cityId)) {
        expect(getDistanceInKm(cities[cityId].center, clinic.location)).toBeLessThan(5);
      }
    }
  });
});
