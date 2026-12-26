'use client';

import clsx from 'clsx';
import { List, Map as MapIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { treatmentIds, type Clinic, type TreatmentId } from '@/core/clinics/clinic.types';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { ClinicDialogs } from './clinic/ClinicDialogs';
import { useClinicDialogs } from './clinic/use-clinic-dialogs';
import { ClinicResultsList } from './ClinicResultsList';
import { ComparisonBar } from './comparison/ComparisonBar';
import type { ClinicFilters } from './filters/clinic-filters';
import { FilterBar } from './filters/FilterBar';
import { searchClinics } from './filters/search-clinics';
import { useClinicFilters } from './filters/use-clinic-filters';
import { useStartPoint } from './map/use-start-point';
import { useCurrentMoment } from './use-current-moment';

// Leaflet needs `window`, so the map is loaded only in the browser
const ClinicMap = dynamic(() => import('./map/ClinicMap'), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-surface" />,
});

interface ClinicSearchProps {
  clinics: Clinic[];
  loadedAt: Date;
}

/** The main screen: filters on top, the clinic list on one side and the map on the other. */
export function ClinicSearch({ clinics, loadedAt }: ClinicSearchProps) {
  const translate = useTranslations();
  const moment = useCurrentMoment(loadedAt);
  const { filters, updateFilters, clearFilters } = useClinicFilters();
  const { startPoint, locationProblem, locateVisitor } = useStartPoint(filters.cityId);
  const dialogs = useClinicDialogs();
  const listRef = useRef<HTMLDivElement>(null);

  const [hoveredClinicId, setHoveredClinicId] = useState<string | null>(null);
  const [selectedClinicId, setSelectedClinicId] = useState<string | null>(null);
  const [isMapShownOnPhone, setIsMapShownOnPhone] = useState(false);

  const treatmentNames = Object.fromEntries(
    treatmentIds.map((id) => [id, translate(`treatments.${id}`)]),
  ) as Record<TreatmentId, string>;
  const results = searchClinics(clinics, filters, { moment, startPoint, treatmentNames });
  const selectedResult = results.find(({ clinic }) => clinic.id === selectedClinicId) ?? null;
  const highlightedClinicId = hoveredClinicId ?? selectedResult?.clinic.id ?? results[0]?.clinic.id ?? null;

  function changeFilters(changes: Partial<ClinicFilters>) {
    setSelectedClinicId(null);
    setHoveredClinicId(null);
    updateFilters(changes);
    listRef.current?.scrollTo({ top: 0 });
  }

  function selectOnMap(clinicId: string | null) {
    setSelectedClinicId(clinicId);
    if (clinicId) {
      document.getElementById(`clinic-${clinicId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <FilterBar
        filters={filters}
        onChange={changeFilters}
        onClear={() => {
          setSelectedClinicId(null);
          clearFilters();
        }}
        resultCount={results.length}
      />

      <div className="relative flex min-h-0 flex-1">
        <div
          ref={listRef}
          className={clsx('w-full overflow-y-auto lg:block lg:w-[42%] lg:max-w-[44rem] lg:shrink-0', isMapShownOnPhone && 'hidden')}
        >
          <ClinicResultsList
            results={results}
            filters={filters}
            selectedClinicId={selectedResult?.clinic.id ?? null}
            onSortChange={(sortOrder) => changeFilters({ sortOrder })}
            onClearFilters={clearFilters}
            onHover={setHoveredClinicId}
            onOpenDetails={dialogs.openDetails}
          />
          <ComparisonBar clinics={clinics} />
        </div>

        <div className={clsx('min-w-0 flex-1 lg:block', !isMapShownOnPhone && 'hidden')}>
          <ClinicMap
            cityId={filters.cityId}
            results={results}
            startPoint={startPoint}
            highlightedClinicId={highlightedClinicId}
            selectedResult={selectedResult}
            onSelect={selectOnMap}
            onOpenDetails={dialogs.openDetails}
            onLocate={locateVisitor}
          />
        </div>

        {locationProblem && (
          <Notice className="absolute end-3 top-3 z-20 max-w-72 rounded-lg bg-white p-3 shadow-lg">
            {translate(`map.locationProblems.${locationProblem}`)}
          </Notice>
        )}
      </div>

      {/* Takes its own place under the list, so it never covers the cards */}
      <div className="border-t border-line px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <Button variant="soft" onClick={() => setIsMapShownOnPhone(!isMapShownOnPhone)} className="w-full">
          {isMapShownOnPhone ? (
            <List className="size-5" aria-hidden="true" />
          ) : (
            <MapIcon className="size-5" aria-hidden="true" />
          )}
          {translate(isMapShownOnPhone ? 'map.showList' : 'map.showMap')}
        </Button>
      </div>

      <ClinicDialogs dialogs={dialogs} />
    </div>
  );
}
