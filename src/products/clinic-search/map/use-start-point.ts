'use client';

import { useState } from 'react';
import { cities } from '@/core/clinics/cities';
import type { CityId, GeoPoint } from '@/core/clinics/clinic.types';
import { getDistanceInKm } from '@/core/clinics/distance';

const CITY_RADIUS_IN_KM = 30;

type LocationProblem = 'unavailable' | 'tooFar';

/** Distances are counted from the city centre until the visitor shares a position near the city. */
export function useStartPoint(cityId: CityId) {
  const [visitorPosition, setVisitorPosition] = useState<GeoPoint | null>(null);
  const [locationProblem, setLocationProblem] = useState<LocationProblem | null>(null);

  const cityCenter = cities[cityId].center;
  const isVisitorNearby =
    visitorPosition !== null && getDistanceInKm(visitorPosition, cityCenter) <= CITY_RADIUS_IN_KM;

  function locateVisitor() {
    if (!navigator.geolocation) {
      setLocationProblem('unavailable');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = { latitude: coords.latitude, longitude: coords.longitude };
        setVisitorPosition(position);
        setLocationProblem(getDistanceInKm(position, cityCenter) <= CITY_RADIUS_IN_KM ? null : 'tooFar');
      },
      () => setLocationProblem('unavailable'),
      { timeout: 10_000 },
    );
  }

  return { startPoint: isVisitorNearby ? visitorPosition : cityCenter, locationProblem, locateVisitor };
}
