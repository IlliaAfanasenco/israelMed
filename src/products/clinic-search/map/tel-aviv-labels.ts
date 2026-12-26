import type messages from '@/messages/en.json';

export type MapLabelKind = 'city' | 'district' | 'park' | 'water' | 'coast' | 'square' | 'street';

interface MapLabel {
  textKey: keyof (typeof messages)['mapLabels'];
  kind: MapLabelKind;
  /** The centre of the label, in pixels of the drawn map. */
  x: number;
  y: number;
  rotation?: number;
}

/** Size of the drawn map picture. The label positions below are counted in its pixels. */
export const drawnMapSize = { width: 1794, height: 1342 };

/** The picture has no text, so its labels can be shown in any language. */
export const telAvivLabels: MapLabel[] = [
  { textKey: 'telAviv', kind: 'city', x: 935, y: 820 },
  { textKey: 'oldNorth', kind: 'district', x: 985, y: 396 },
  { textKey: 'sarona', kind: 'district', x: 1505, y: 900 },
  { textKey: 'yarkonPark', kind: 'park', x: 1417, y: 119 },
  { textKey: 'yarkonRiver', kind: 'water', x: 1096, y: 174, rotation: -9 },
  { textKey: 'mediterraneanSea', kind: 'water', x: 197, y: 362 },
  { textKey: 'marina', kind: 'coast', x: 286, y: 507 },
  { textKey: 'gordonBeach', kind: 'coast', x: 214, y: 695 },
  { textKey: 'frishmanBeach', kind: 'coast', x: 160, y: 869 },
  { textKey: 'bograshovBeach', kind: 'coast', x: 92, y: 1071 },
  { textKey: 'dizengoffSquare', kind: 'square', x: 878, y: 523 },
  { textKey: 'habimaSquare', kind: 'square', x: 1260, y: 860 },
  { textKey: 'carmelMarket', kind: 'square', x: 488, y: 1209 },
  { textKey: 'rothschildBoulevard', kind: 'square', x: 968, y: 1235 },
  { textKey: 'nordau', kind: 'street', x: 930, y: 241, rotation: 8 },
  { textKey: 'dizengoff', kind: 'street', x: 788, y: 307, rotation: 79 },
  { textKey: 'dizengoff', kind: 'street', x: 859, y: 685, rotation: -80 },
  { textKey: 'arlozorov', kind: 'street', x: 1022, y: 456, rotation: -4 },
  { textKey: 'ibnGabirol', kind: 'street', x: 1543, y: 388, rotation: -70 },
  { textKey: 'ibnGabirol', kind: 'street', x: 1184, y: 657, rotation: -74 },
  { textKey: 'benYehuda', kind: 'street', x: 447, y: 630, rotation: -77 },
  { textKey: 'haYarkon', kind: 'street', x: 340, y: 778, rotation: -70 },
  { textKey: 'frishman', kind: 'street', x: 663, y: 697, rotation: 14 },
  { textKey: 'kaplan', kind: 'street', x: 1416, y: 711, rotation: 16 },
  { textKey: 'bograshov', kind: 'street', x: 591, y: 940, rotation: 3 },
  { textKey: 'sheinkin', kind: 'street', x: 861, y: 1008, rotation: -17 },
  { textKey: 'allenby', kind: 'street', x: 608, y: 1021, rotation: 27 },
  { textKey: 'kingGeorge', kind: 'street', x: 1112, y: 1128, rotation: -62 },
];
