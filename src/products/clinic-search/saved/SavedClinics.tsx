'use client';

import { useTranslations } from 'next-intl';
import { cities } from '@/core/clinics/cities';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Link } from '@/i18n/navigation';
import { getButtonClasses } from '@/ui/button-styles';
import { EmptyState } from '@/ui/EmptyState';
import { ClinicCard } from '../clinic/ClinicCard';
import { ClinicDialogs } from '../clinic/ClinicDialogs';
import { useClinicDialogs } from '../clinic/use-clinic-dialogs';
import { ComparisonBar } from '../comparison/ComparisonBar';
import { describeClinic } from '../filters/search-clinics';
import { useCurrentMoment } from '../use-current-moment';
import { useSavedClinics } from './use-saved-clinics';

interface SavedClinicsProps {
  clinics: Clinic[];
  loadedAt: Date;
}

export function SavedClinics({ clinics, loadedAt }: SavedClinicsProps) {
  const translate = useTranslations('saved');
  const moment = useCurrentMoment(loadedAt);
  const { savedClinicIds } = useSavedClinics();
  const dialogs = useClinicDialogs();

  const results = clinics
    .filter((clinic) => savedClinicIds.includes(clinic.id))
    .map((clinic) => describeClinic(clinic, { moment, startPoint: cities[clinic.cityId].center }));

  if (results.length === 0) {
    return (
      <EmptyState
        title={translate('emptyTitle')}
        description={translate('emptyDescription')}
        action={
          <Link href="/" className={getButtonClasses()}>
            {translate('findClinics')}
          </Link>
        }
      />
    );
  }

  return (
    <>
      <ul className="border-t border-line">
        {results.map((result) => (
          <li key={result.clinic.id}>
            <ClinicCard result={result} onOpen={() => dialogs.openDetails(result)} />
          </li>
        ))}
      </ul>
      <ComparisonBar clinics={clinics} />
      <ClinicDialogs dialogs={dialogs} />
    </>
  );
}
