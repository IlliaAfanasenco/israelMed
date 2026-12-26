'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const REFRESH_INTERVAL_IN_MS = 5_000;

/** Reloads server data every few seconds, so new messages appear by themselves. */
export function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, REFRESH_INTERVAL_IN_MS);
    return () => clearInterval(timer);
  }, [router]);

  return null;
}
