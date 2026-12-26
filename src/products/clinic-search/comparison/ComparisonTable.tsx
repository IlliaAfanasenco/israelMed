'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { cities } from '@/core/clinics/cities';
import {
  healthFundIds,
  spokenLanguageIds,
  treatmentIds,
  type Clinic,
} from '@/core/clinics/clinic.types';
import { Link } from '@/i18n/navigation';
import { Button } from '@/ui/Button';
import { getButtonClasses } from '@/ui/button-styles';
import { EmptyState } from '@/ui/EmptyState';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import { ClinicDialogs } from '../clinic/ClinicDialogs';
import { ClinicAddress, RatingAndDistance } from '../clinic/ClinicSummaryLines';
import { OpeningStatusLabel } from '../clinic/OpeningStatusLabel';
import { useClinicDialogs } from '../clinic/use-clinic-dialogs';
import { describeClinic } from '../filters/search-clinics';
import { useCurrentMoment } from '../use-current-moment';
import { hasDifference, type ComparisonRow } from './comparison-rows';
import { ComparisonSection } from './ComparisonSection';
import { useComparison } from './use-comparison';

interface ComparisonTableProps {
  clinics: Clinic[];
  loadedAt: Date;
}

export function ComparisonTable({ clinics, loadedAt }: ComparisonTableProps) {
  const translate = useTranslations();
  const moment = useCurrentMoment(loadedAt);
  const { comparedClinicIds, toggleCompared } = useComparison();
  const dialogs = useClinicDialogs();
  const [showsOnlyDifferences, setShowsOnlyDifferences] = useState(false);

  const results = clinics
    .filter((clinic) => comparedClinicIds.includes(clinic.id))
    .map((clinic) => describeClinic(clinic, { moment, startPoint: cities[clinic.cityId].center }));

  const comparedClinics = results.map(({ clinic }) => clinic);

  if (results.length === 0) {
    return (
      <EmptyState
        title={translate('comparison.emptyTitle')}
        description={translate('comparison.emptyDescription')}
        action={
          <Link href="/" className={getButtonClasses()}>
            {translate('saved.findClinics')}
          </Link>
        }
      />
    );
  }

  const sections: { title: string; rows: ComparisonRow[] }[] = [
    {
      title: translate('clinic.treatments'),
      rows: treatmentIds.map((id) => ({
        id,
        label: translate(`treatments.${id}`),
        isOffered: (clinic) => clinic.treatments.includes(id),
      })),
    },
    {
      title: translate('clinic.healthFunds'),
      rows: healthFundIds.map((id) => ({
        id,
        label: translate(`healthFunds.${id}`),
        isOffered: (clinic) => clinic.healthFunds.includes(id),
      })),
    },
    {
      title: translate('clinic.languages'),
      rows: spokenLanguageIds.map((id) => ({
        id,
        label: translate(`spokenLanguages.${id}`),
        isOffered: (clinic) => clinic.languages.includes(id),
      })),
    },
  ];
  const canDiffer = results.length > 1;
  const hasAnyDifference = sections.some(({ rows }) => rows.some((row) => hasDifference(row, comparedClinics)));
  const isVisible = (row: ComparisonRow) =>
    !canDiffer || !showsOnlyDifferences || hasDifference(row, comparedClinics);

  return (
    <>
      {canDiffer && (
        <div className="mb-3 flex flex-wrap items-center gap-x-6">
          <ToggleSwitch
            label={translate('comparison.onlyDifferences')}
            isOn={showsOnlyDifferences}
            onChange={setShowsOnlyDifferences}
          />
          <p className="flex items-center gap-2 text-sm text-muted lg:text-xs">
            {hasAnyDifference && <span className="h-4 w-6 border-s-3 border-brand bg-brand-soft" aria-hidden="true" />}
            {translate(hasAnyDifference ? 'comparison.differencesHint' : 'comparison.noDifferences')}
          </p>
        </div>
      )}
      {/* `relative` keeps the hidden screen reader texts inside the scrolled area */}
      <div className="relative overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[34rem] border-collapse text-start lg:min-w-[42rem]">
          <thead>
            <tr className="border-b border-line align-top">
              <td className="sticky start-0 w-36 bg-white p-4 lg:w-52" />
              {results.map((result) => (
                <th key={result.clinic.id} scope="col" className="p-4 text-start font-normal">
                  <div className="flex items-start justify-between gap-2">
                    <span className="heading-tight text-base font-bold">{result.clinic.name}</span>
                    <button
                      type="button"
                      onClick={() => toggleCompared(result.clinic.id)}
                      aria-label={translate('comparison.removeClinic', { name: result.clinic.name })}
                      className="flex size-11 shrink-0 lg:size-9 items-center justify-center rounded-lg hover:bg-surface"
                    >
                      <X className="size-5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="my-2 flex flex-col gap-1 text-sm lg:text-[0.8125rem]">
                    <RatingAndDistance result={result} />
                    <ClinicAddress result={result} />
                    <OpeningStatusLabel status={result.openingStatus} />
                  </div>
                  <Button onClick={() => dialogs.openBooking(result)}>{translate('booking.title')}</Button>
                </th>
              ))}
            </tr>
          </thead>
          {sections.map(({ title, rows }) => (
            <ComparisonSection key={title} title={title} clinics={comparedClinics} rows={rows.filter(isVisible)} />
          ))}
        </table>
      </div>
      <ClinicDialogs dialogs={dialogs} />
    </>
  );
}
