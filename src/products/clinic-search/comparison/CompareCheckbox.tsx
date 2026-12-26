'use client';

import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { useComparison } from './use-comparison';

export function CompareCheckbox({ clinic }: { clinic: Clinic }) {
  const translate = useTranslations('comparison');
  const { comparedClinicIds, isFull, toggleCompared } = useComparison();
  const isCompared = comparedClinicIds.includes(clinic.id);

  return (
    <label className="flex min-h-11 cursor-pointer lg:min-h-6 items-center gap-2 text-sm text-muted lg:text-xs has-disabled:cursor-not-allowed has-disabled:opacity-55">
      <input
        type="checkbox"
        className="size-4 lg:size-3.5 accent-brand"
        checked={isCompared}
        disabled={isFull && !isCompared}
        onChange={() => toggleCompared(clinic.id)}
        aria-label={translate('addClinic', { name: clinic.name })}
      />
      {translate('add')}
    </label>
  );
}
