'use client';

import { useEffect, useState } from 'react';

const ONE_MINUTE = 60_000;

/**
 * The current time, refreshed every minute, so "Open until" stays correct on a page left open.
 * It starts from the server time: this way the first render matches the server HTML.
 */
export function useCurrentMoment(loadedAt: Date): Date {
  const [moment, setMoment] = useState(loadedAt);

  useEffect(() => {
    const timer = setInterval(() => setMoment(new Date()), ONE_MINUTE);
    return () => clearInterval(timer);
  }, []);

  return moment;
}
