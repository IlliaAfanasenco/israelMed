'use client';

import { useSyncExternalStore } from 'react';
import { createBrowserList } from './browser-list';

const savedClinics = createBrowserList('israelmeds.saved-clinics');

export function useSavedClinics() {
  const savedClinicIds = useSyncExternalStore(
    savedClinics.subscribe,
    savedClinics.getSnapshot,
    savedClinics.getServerSnapshot,
  );
  return { savedClinicIds, toggleSaved: savedClinics.toggle };
}
