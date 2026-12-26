'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/**
 * Leaflet notices only changes of the browser window. The map container can also change by itself,
 * for example when the map is opened on a phone, so its size is watched here. Shows nothing.
 */
export function ContainerSizeWatcher() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}
