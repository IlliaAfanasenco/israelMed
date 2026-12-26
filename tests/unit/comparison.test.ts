import { describe, expect, it } from 'vitest';
import type { Clinic, SpokenLanguageId } from '@/core/clinics/clinic.types';
import { hasDifference, type ComparisonRow } from '@/products/clinic-search/comparison/comparison-rows';

const createClinic = (languages: SpokenLanguageId[]) => ({ languages }) as Clinic;
const cedar = createClinic(['hebrew', 'english', 'russian']);
const olive = createClinic(['hebrew', 'english', 'french']);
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
