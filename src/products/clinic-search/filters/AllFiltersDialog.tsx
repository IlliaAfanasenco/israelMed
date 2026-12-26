'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { SelectField } from '@/ui/SelectField';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import type { ClinicFilters } from './clinic-filters';
import { useFilterOptions } from './use-filter-options';

interface AllFiltersDialogProps {
  filters: ClinicFilters;
  onChange: (changes: Partial<ClinicFilters>) => void;
  onClear: () => void;
  onClose: () => void;
  resultCount: number;
}

export function AllFiltersDialog({ filters, onChange, onClear, onClose, resultCount }: AllFiltersDialogProps) {
  const translate = useTranslations('filters');
  const options = useFilterOptions();

  return (
    <Dialog
      title={translate('allFilters')}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{translate('showResults', { count: resultCount })}</Button>
          <Button variant="soft" onClick={onClear}>
            {translate('clearAll')}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <LabelledFilter label={translate('treatment')}>
          <SelectField
            label={translate('treatment')}
            value={filters.treatmentId ?? ''}
            options={options.treatments}
            onChange={(treatmentId) => onChange({ treatmentId: treatmentId || null })}
          />
        </LabelledFilter>
        <LabelledFilter label={translate('healthFund')}>
          <SelectField
            label={translate('healthFund')}
            value={filters.healthFundId ?? ''}
            options={options.healthFunds}
            onChange={(healthFundId) => onChange({ healthFundId: healthFundId || null })}
          />
        </LabelledFilter>
        <LabelledFilter label={translate('spokenLanguage')}>
          <SelectField
            label={translate('spokenLanguage')}
            value={filters.languageId ?? ''}
            options={options.languages}
            onChange={(languageId) => onChange({ languageId: languageId || null })}
          />
        </LabelledFilter>
        <LabelledFilter label={translate('rating')}>
          <SelectField
            label={translate('rating')}
            value={filters.minimumRating ?? ''}
            options={options.ratings}
            onChange={(minimumRating) => onChange({ minimumRating: minimumRating || null })}
          />
        </LabelledFilter>
        <ToggleSwitch
          label={translate('openNow')}
          isOn={filters.isOpenNow}
          onChange={(isOpenNow) => onChange({ isOpenNow })}
        />
      </div>
    </Dialog>
  );
}

function LabelledFilter({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-semibold" aria-hidden="true">
        {label}
      </span>
      {children}
    </div>
  );
}
