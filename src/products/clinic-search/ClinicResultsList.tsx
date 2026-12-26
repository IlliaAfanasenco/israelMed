'use client';

import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { Notice } from '@/ui/Notice';
import { ClinicCard } from './clinic/ClinicCard';
import { countAppliedFilters, type ClinicFilters, type SortOrder } from './filters/clinic-filters';
import type { ClinicSearchResult } from './filters/search-clinics';
import { useFilterOptions } from './filters/use-filter-options';

interface ClinicResultsListProps {
  results: ClinicSearchResult[];
  filters: ClinicFilters;
  selectedClinicId: string | null;
  onSortChange: (sortOrder: SortOrder) => void;
  onClearFilters: () => void;
  onHover: (clinicId: string | null) => void;
  onOpenDetails: (result: ClinicSearchResult) => void;
}

export function ClinicResultsList({
  results,
  filters,
  selectedClinicId,
  onSortChange,
  onClearFilters,
  onHover,
  onOpenDetails,
}: ClinicResultsListProps) {
  const translate = useTranslations();
  const { sortOrders } = useFilterOptions();
  const canClearFilters = countAppliedFilters(filters) > 0 || filters.searchText !== '';

  return (
    <>
      <header className="px-4 pt-5 lg:px-5 lg:pt-4">
        <h1 className="heading-tight text-2xl leading-tight font-bold lg:text-xl">
          {translate(`searchTitles.${filters.cityId}`)}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 border-b border-line pt-1 pb-1">
          <p aria-live="polite">
            <strong>{translate('search.clinicCount', { count: results.length })}</strong>
          </p>
          {canClearFilters ? (
            <button type="button" onClick={onClearFilters} className="min-h-11 text-sm font-semibold text-brand lg:min-h-9">
              {translate('filters.clearAll')}
            </button>
          ) : (
            <span className="text-sm text-muted lg:text-xs">· {translate('common.demoData')}</span>
          )}
          <label className="relative ms-auto flex items-center gap-1.5">
            <span>{translate('sorting.label')}</span>
            <select
              value={filters.sortOrder}
              onChange={(event) => onSortChange(event.target.value as SortOrder)}
              className="h-11 appearance-none lg:h-9 bg-transparent pe-6"
            >
              {sortOrders.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-0 size-4" aria-hidden="true" />
          </label>
        </div>
      </header>

      {results.length > 0 ? (
        <ul>
          {results.map((result) => (
            <li key={result.clinic.id} id={`clinic-${result.clinic.id}`}>
              <ClinicCard
                result={result}
                isSelected={result.clinic.id === selectedClinicId}
                onHoverChange={(isHovered) => onHover(isHovered ? result.clinic.id : null)}
                onOpen={() => onOpenDetails(result)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="p-4 lg:p-5">
          <EmptyState
            title={translate('search.nothingFound')}
            description={translate('search.nothingFoundHint')}
            action={<Button onClick={onClearFilters}>{translate('filters.clearAll')}</Button>}
          />
        </div>
      )}
      <Notice className="px-4 py-4 lg:px-5">{translate('common.demoClinics')}</Notice>
    </>
  );
}
