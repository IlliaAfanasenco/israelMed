'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { defaultFilters, parseFilters, serializeFilters, type ClinicFilters } from './clinic-filters';

/** Keeps the filters in the page address too, so a search can be shared or restored later. */
export function useClinicFilters() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(() => parseFilters(new URLSearchParams(searchParams)));

  function updateFilters(changes: Partial<ClinicFilters>) {
    const updatedFilters = { ...filters, ...changes };
    setFilters(updatedFilters);

    const query = serializeFilters(updatedFilters);
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }

  function clearFilters() {
    updateFilters({ ...defaultFilters, cityId: filters.cityId, sortOrder: filters.sortOrder });
  }

  return { filters, updateFilters, clearFilters };
}
