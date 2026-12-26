'use client';

import { divIcon } from 'leaflet';
import { Marker } from 'react-leaflet';
import type { GeoPoint } from '@/core/clinics/clinic.types';

const dotIcon = divIcon({ className: '', iconSize: [0, 0], html: '<div class="position-dot"></div>' });

export function PositionDot({ position }: { position: GeoPoint }) {
  return (
    <Marker
      position={[position.latitude, position.longitude]}
      icon={dotIcon}
      interactive={false}
      keyboard={false}
      zIndexOffset={-1000}
    />
  );
}
