'use client';

import { useSyncExternalStore } from 'react';
import { createBrowserList } from '../saved/browser-list';

export const MAXIMUM_COMPARED_CLINICS = 3;

const comparedClinics = createBrowserList('israelmeds.compared-clinics', MAXIMUM_COMPARED_CLINICS);

export function useComparison() {
  const comparedClinicIds = useSyncExternalStore(
    comparedClinics.subscribe,
    comparedClinics.getSnapshot,
    comparedClinics.getServerSnapshot,
  );
  return {
    comparedClinicIds,
    isFull: comparedClinicIds.length >= MAXIMUM_COMPARED_CLINICS,
    toggleCompared: comparedClinics.toggle,
    clearComparison: comparedClinics.clear,
  };
}
