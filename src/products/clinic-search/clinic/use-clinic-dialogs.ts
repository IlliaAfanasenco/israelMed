'use client';

import { useState } from 'react';
import type { ClinicSearchResult } from '../filters/search-clinics';

type OpenDialog = { type: 'details' | 'booking'; result: ClinicSearchResult } | null;

/** Controls which clinic window is open: the details or the appointment form. */
export function useClinicDialogs() {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  return {
    openDialog,
    openDetails: (result: ClinicSearchResult) => setOpenDialog({ type: 'details', result }),
    openBooking: (result: ClinicSearchResult) => setOpenDialog({ type: 'booking', result }),
    close: () => setOpenDialog(null),
  };
}

export type ClinicDialogsController = ReturnType<typeof useClinicDialogs>;
