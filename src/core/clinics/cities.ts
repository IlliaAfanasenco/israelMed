import type { CityId, GeoPoint } from './clinic.types';

interface City {
  center: GeoPoint;
  defaultZoom: number;
}

export const cities: Record<CityId, City> = {
  telAviv: { center: { latitude: 32.07849, longitude: 34.77993 }, defaultZoom: 14 },
  jerusalem: { center: { latitude: 31.7817, longitude: 35.2153 }, defaultZoom: 13 },
  haifa: { center: { latitude: 32.8103, longitude: 34.9925 }, defaultZoom: 13 },
  netanya: { center: { latitude: 32.3286, longitude: 34.8567 }, defaultZoom: 14 },
  beerSheva: { center: { latitude: 31.2497, longitude: 34.7925 }, defaultZoom: 13 },
};
