import { useTranslations } from 'next-intl';
import { cityIds, healthFundIds, spokenLanguageIds, treatmentIds } from '@/core/clinics/clinic.types';
import type { SelectOption } from '@/ui/SelectField';
import { minimumRatings, sortOrders } from './clinic-filters';

/** The empty value stands for "Any". */
function withAnyOption<Value extends string>(anyLabel: string, options: SelectOption<Value>[]) {
  return [{ value: '' as const, label: anyLabel }, ...options];
}

/** Translated option lists for every filter. */
export function useFilterOptions() {
  const translate = useTranslations();

  return {
    cities: cityIds.map((id) => ({ value: id, label: translate(`cities.${id}`) })),
    treatments: withAnyOption(
      translate('filters.anyTreatment'),
      treatmentIds.map((id) => ({ value: id, label: translate(`treatments.${id}`) })),
    ),
    healthFunds: withAnyOption(
      translate('filters.anyHealthFund'),
      healthFundIds.map((id) => ({ value: id, label: translate(`healthFunds.${id}`) })),
    ),
    languages: withAnyOption(
      translate('filters.anyLanguage'),
      spokenLanguageIds.map((id) => ({ value: id, label: translate(`spokenLanguages.${id}`) })),
    ),
    ratings: withAnyOption(
      translate('filters.anyRating'),
      minimumRatings.map((rating) => ({ value: rating, label: translate('filters.ratingFrom', { rating }) })),
    ),
    sortOrders: sortOrders.map((order) => ({ value: order, label: translate(`sorting.${order}`) })),
  };
}
