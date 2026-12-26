'use client';

import clsx from 'clsx';
import { MapPin, Search, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SelectField } from '@/ui/SelectField';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import { ToothIcon } from '@/ui/ToothIcon';
import { AllFiltersDialog } from './AllFiltersDialog';
import { countAppliedFilters, type ClinicFilters } from './clinic-filters';
import { useFilterOptions } from './use-filter-options';

interface FilterBarProps {
  filters: ClinicFilters;
  onChange: (changes: Partial<ClinicFilters>) => void;
  onClear: () => void;
  resultCount: number;
}

export function FilterBar({ filters, onChange, onClear, resultCount }: FilterBarProps) {
  const translate = useTranslations('filters');
  const options = useFilterOptions();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const appliedFilterCount = countAppliedFilters(filters);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3 lg:flex-nowrap lg:px-5 lg:py-2.5">
      <label className="relative min-w-0 basis-full lg:flex-1 lg:basis-0">
        <span className="sr-only">{translate('searchPlaceholder')}</span>
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4.5 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={filters.searchText}
          onChange={(event) => onChange({ searchText: event.target.value })}
          placeholder={translate('searchPlaceholder')}
          className="h-11 w-full rounded-lg border border-field ps-10 lg:h-9 pe-3 placeholder:text-muted hover:border-brand"
        />
      </label>

      <SelectField
        label={translate('city')}
        value={filters.cityId}
        options={options.cities}
        onChange={(cityId) => onChange({ cityId })}
        icon={<MapPin className="size-4.5" aria-hidden="true" />}
        className="flex-1 lg:w-36 lg:flex-none"
      />
      <SelectField
        label={translate('treatment')}
        value={filters.treatmentId ?? ''}
        options={options.treatments}
        onChange={(treatmentId) => onChange({ treatmentId: treatmentId || null })}
        icon={<ToothIcon className="size-4.5" />}
        isActive={filters.treatmentId !== null}
        className="hidden w-44 lg:block"
      />
      <SelectField
        label={translate('healthFund')}
        value={filters.healthFundId ?? ''}
        options={options.healthFunds}
        onChange={(healthFundId) => onChange({ healthFundId: healthFundId || null })}
        icon={<ShieldCheck className="size-4.5" aria-hidden="true" />}
        isActive={filters.healthFundId !== null}
        className="hidden w-44 lg:block"
      />
      <div className="hidden px-2 xl:block">
        <ToggleSwitch
          label={translate('openNow')}
          isOn={filters.isOpenNow}
          onChange={(isOpenNow) => onChange({ isOpenNow })}
        />
      </div>

      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className={clsx(
          'inline-flex h-11 items-center lg:h-9 gap-2 rounded-lg border px-3.5 whitespace-nowrap hover:border-brand',
          appliedFilterCount > 0 ? 'border-brand bg-brand-faint text-brand' : 'border-field',
        )}
      >
        <SlidersHorizontal className="size-4.5" aria-hidden="true" />
        {translate('allFilters')}
        {appliedFilterCount > 0 && (
          <span className="flex size-4.5 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
            {appliedFilterCount}
          </span>
        )}
      </button>

      {isDialogOpen && (
        <AllFiltersDialog
          filters={filters}
          onChange={onChange}
          onClear={onClear}
          onClose={() => setIsDialogOpen(false)}
          resultCount={resultCount}
        />
      )}
    </div>
  );
}
