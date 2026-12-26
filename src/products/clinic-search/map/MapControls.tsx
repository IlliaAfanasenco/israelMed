'use client';

import { LocateFixed, Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import type { MapStyle } from './map-settings';

const buttonClasses =
  'flex size-11 lg:size-9 items-center justify-center bg-white text-ink hover:bg-surface disabled:text-field';

interface MapControlsProps {
  onLocate: () => void;
  mapStyle: MapStyle;
  /** Missing when the city has only one kind of map. */
  onStyleChange?: (mapStyle: MapStyle) => void;
}

export function MapControls({ onLocate, mapStyle, onStyleChange }: MapControlsProps) {
  const translate = useTranslations('map');
  const map = useMap();

  const readZoomLimits = () => ({
    canZoomIn: map.getZoom() < map.getMaxZoom(),
    canZoomOut: map.getZoom() > map.getMinZoom(),
  });
  const [{ canZoomIn, canZoomOut }, setZoomLimits] = useState(readZoomLimits);
  useMapEvents({
    zoomend: () => setZoomLimits(readZoomLimits()),
    zoomlevelschange: () => setZoomLimits(readZoomLimits()),
  });

  return (
    <div className="absolute right-4 bottom-8 z-[1000] flex flex-col items-end gap-2">
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-lg shadow-md">
        <button
          type="button"
          aria-label={translate('zoomIn')}
          disabled={!canZoomIn}
          onClick={() => map.zoomIn()}
          className={buttonClasses}
        >
          <Plus className="size-4.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={translate('zoomOut')}
          disabled={!canZoomOut}
          onClick={() => map.zoomOut()}
          className={buttonClasses}
        >
          <Minus className="size-4.5" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label={translate('locate')}
        onClick={onLocate}
        className={`${buttonClasses} rounded-lg shadow-md`}
      >
        <LocateFixed className="size-4.5" aria-hidden="true" />
      </button>
      {onStyleChange && (
        <button
          type="button"
          onClick={() => onStyleChange(mapStyle === 'illustrated' ? 'streets' : 'illustrated')}
          className="min-h-11 rounded-lg bg-white px-3 text-sm shadow-md lg:min-h-8 lg:px-2.5 lg:text-xs hover:bg-surface"
        >
          {translate(mapStyle === 'illustrated' ? 'showStreets' : 'showIllustrated')}
        </button>
      )}
    </div>
  );
}
