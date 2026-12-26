import type { LatLngBoundsExpression } from 'leaflet';

export type MapStyle = 'illustrated' | 'streets';

/** A drawn map of Tel Aviv without text: the names are in `tel-aviv-labels.ts`. The bounds tie the picture to real coordinates. */
export const illustratedTelAviv: { imageUrl: string; bounds: LatLngBoundsExpression } = {
  imageUrl: '/images/maps/tel-aviv-illustrated-no-labels.jpg',
  bounds: [
    [32.06436, 34.75398],
    [32.09381, 34.80044],
  ],
};

export const streetTiles = {
  url: process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};
