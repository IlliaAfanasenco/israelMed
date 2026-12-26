'use client';

import 'leaflet/dist/leaflet.css';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { cities } from '@/core/clinics/cities';
import type { CityId, GeoPoint } from '@/core/clinics/clinic.types';
import type { ClinicSearchResult } from '../filters/search-clinics';
import { ClinicPin } from './ClinicPin';
import { ClinicPopup } from './ClinicPopup';
import { ContainerSizeWatcher } from './ContainerSizeWatcher';
import { IllustratedMapLayer } from './IllustratedMapLayer';
import { MapControls } from './MapControls';
import { streetTiles, type MapStyle } from './map-settings';
import { PositionDot } from './PositionDot';

export interface ClinicMapProps {
  cityId: CityId;
  results: ClinicSearchResult[];
  /** The point distances are counted from: the city centre or the visitor's own position. */
  startPoint: GeoPoint;
  highlightedClinicId: string | null;
  selectedResult: ClinicSearchResult | null;
  onSelect: (clinicId: string | null) => void;
  onOpenDetails: (result: ClinicSearchResult) => void;
  onLocate: () => void;
}

export default function ClinicMap({
  cityId,
  results,
  startPoint,
  highlightedClinicId,
  selectedResult,
  onSelect,
  onOpenDetails,
  onLocate,
}: ClinicMapProps) {
  const translate = useTranslations('map');
  const [preferredStyle, setPreferredStyle] = useState<MapStyle>('illustrated');

  const hasIllustratedMap = cityId === 'telAviv';
  const mapStyle: MapStyle = hasIllustratedMap ? preferredStyle : 'streets';
  const { center, defaultZoom } = cities[cityId];

  return (
    // Leaflet positions its layers from the left edge, so the map itself is always left-to-right
    <section dir="ltr" aria-label={translate('label')} className="relative isolate h-full">
      <MapContainer
        key={`${cityId}-${mapStyle}`}
        center={[center.latitude, center.longitude]}
        zoom={defaultZoom}
        zoomSnap={mapStyle === 'illustrated' ? 0 : 1}
        zoomControl={false}
        attributionControl={mapStyle === 'streets'}
        className="h-full"
      >
        {/* Goes first, to hear about the zoom limits that the map layers set */}
        <MapControls
          onLocate={onLocate}
          mapStyle={mapStyle}
          onStyleChange={hasIllustratedMap ? setPreferredStyle : undefined}
        />
        {mapStyle === 'illustrated' ? (
          <IllustratedMapLayer />
        ) : (
          <TileLayer url={streetTiles.url} attribution={streetTiles.attribution} maxZoom={19} />
        )}
        <ContainerSizeWatcher />
        <PositionDot position={startPoint} />
        {results.map((result) => (
          <ClinicPin
            key={result.clinic.id}
            clinic={result.clinic}
            isHighlighted={result.clinic.id === highlightedClinicId}
            onSelect={() => onSelect(result.clinic.id)}
          />
        ))}
        {selectedResult && (
          <ClinicPopup
            key={selectedResult.clinic.id}
            result={selectedResult}
            onClose={() => onSelect(null)}
            onOpenDetails={() => onOpenDetails(selectedResult)}
          />
        )}
      </MapContainer>
    </section>
  );
}
