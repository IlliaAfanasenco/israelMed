import { describe, expect, it } from 'vitest';
import { telAvivClinics } from '@/core/clinics/catalog/tel-aviv-clinics';
import type { SpokenLanguageId } from '@/core/clinics/clinic.types';
import { hasDifference, type ComparisonRow } from '@/products/clinic-search/comparison/comparison-rows';

const [cedar, olive] = telAvivClinics as [(typeof telAvivClinics)[0], (typeof telAvivClinics)[0]];
const speaks = (id: SpokenLanguageId): ComparisonRow => ({
  id,
  label: id,
  isOffered: (clinic) => clinic.languages.includes(id),
});

describe('hasDifference', () => {
  it('finds rows that only some clinics offer', () => {
    expect(hasDifference(speaks('russian'), [cedar, olive])).toBe(true);
    expect(hasDifference(speaks('russian'), [olive, cedar])).toBe(true);
  });

  it('ignores rows that all or none of the clinics offer', () => {
    expect(hasDifference(speaks('hebrew'), [cedar, olive])).toBe(false);
    expect(hasDifference(speaks('arabic'), [cedar, olive])).toBe(false);
  });

  it('finds nothing in a single clinic', () => {
    expect(hasDifference(speaks('russian'), [cedar])).toBe(false);
  });
});
