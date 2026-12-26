'use client';

import { divIcon } from 'leaflet';
import { useMemo } from 'react';
import { Marker } from 'react-leaflet';
import type { Clinic } from '@/core/clinics/clinic.types';

interface ClinicPinProps {
  clinic: Clinic;
  isHighlighted: boolean;
  onSelect: () => void;
}

export function ClinicPin({ clinic, isHighlighted, onSelect }: ClinicPinProps) {
  const rating = clinic.rating.toFixed(1);

  const icon = useMemo(
    () =>
      divIcon({
        className: '',
        iconSize: [0, 0],
        html: `<span class="clinic-pin" data-active="${isHighlighted}"><span aria-hidden="true">★</span>${rating}</span>`,
      }),
    [isHighlighted, rating],
  );

  return (
    <Marker
      position={[clinic.location.latitude, clinic.location.longitude]}
      icon={icon}
      title={clinic.name}
      alt={clinic.name}
      zIndexOffset={isHighlighted ? 1000 : 0}
      eventHandlers={{ click: onSelect }}
    />
  );
}
