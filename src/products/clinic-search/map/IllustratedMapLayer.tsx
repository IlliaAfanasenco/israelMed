'use client';

import { latLngBounds } from 'leaflet';
import { useEffect } from 'react';
import { ImageOverlay, useMap } from 'react-leaflet';
import { MapLabels } from './MapLabels';
import { illustratedTelAviv } from './map-settings';

const EXTRA_ZOOM_LEVELS = 3;

/** Shows the drawn map and keeps it covering the whole container at any window size. */
export function IllustratedMapLayer() {
  const map = useMap();

  useEffect(() => {
    const bounds = latLngBounds(illustratedTelAviv.bounds as [[number, number], [number, number]]);

    function coverContainer() {
      if (map.getSize().x === 0) return; // The map is hidden, for example behind the list on a phone
      map.setMinZoom(0);
      const coveringZoom = map.getBoundsZoom(bounds, true);
      map.setMaxZoom(coveringZoom + EXTRA_ZOOM_LEVELS);
      map.setView(bounds.getCenter(), coveringZoom, { animate: false });
      map.setMinZoom(coveringZoom);
      map.setMaxBounds(bounds);
    }

    coverContainer();
    map.on('resize', coverContainer);
    return () => {
      map.off('resize', coverContainer);
    };
  }, [map]);

  return (
    <>
      <ImageOverlay url={illustratedTelAviv.imageUrl} bounds={illustratedTelAviv.bounds} />
      <MapLabels bounds={illustratedTelAviv.bounds} />
    </>
  );
}
