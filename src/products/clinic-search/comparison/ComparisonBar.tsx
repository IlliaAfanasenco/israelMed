'use client';

import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Link } from '@/i18n/navigation';
import { Button } from '@/ui/Button';
import { getButtonClasses } from '@/ui/button-styles';
import { useComparison } from './use-comparison';

/** Sticks to the bottom of the clinic list while at least one clinic is chosen. */
export function ComparisonBar({ clinics }: { clinics: Clinic[] }) {
  const translate = useTranslations('comparison');
  const { comparedClinicIds, clearComparison } = useComparison();
  const comparedClinics = clinics.filter((clinic) => comparedClinicIds.includes(clinic.id));

  if (comparedClinics.length === 0) return null;

  return (
    <div className="sticky bottom-3 z-10 m-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-3 shadow-xl">
      <p className="me-auto min-w-0 flex-1 basis-40 text-sm">
        <strong className="block">{translate('selected', { count: comparedClinics.length })}</strong>
        <span className="line-clamp-1 text-muted">{comparedClinics.map((clinic) => clinic.name).join(', ')}</span>
      </p>
      <Button variant="soft" onClick={clearComparison}>
        {translate('clear')}
      </Button>
      <Link href="/compare" className={getButtonClasses()}>
        {translate('open')}
      </Link>
    </div>
  );
}
