'use client';

import clsx from 'clsx';
import type { LatLngBoundsExpression } from 'leaflet';
import { useTranslations } from 'next-intl';
import { SVGOverlay } from 'react-leaflet';
import { drawnMapSize, telAvivLabels, type MapLabelKind } from './tel-aviv-labels';

const labelStyles: Record<MapLabelKind, { fontSize: number; className: string }> = {
  city: { fontSize: 76, className: 'fill-ink font-bold' },
  district: { fontSize: 40, className: 'fill-[#1c2b45] font-bold uppercase' },
  park: { fontSize: 36, className: 'fill-[#1c4a2c] font-semibold' },
  water: { fontSize: 36, className: 'fill-[#0b4a8f] italic' },
  coast: { fontSize: 30, className: 'fill-[#0b3f7d] font-semibold' },
  square: { fontSize: 30, className: 'fill-[#1c2b45] font-semibold' },
  street: { fontSize: 29, className: 'fill-[#1c2b45]' },
};

const LINE_HEIGHT = 1.12;

/** Street and place names over the drawn map, in the language of the page. They zoom with the map. */
export function MapLabels({ bounds }: { bounds: LatLngBoundsExpression }) {
  const translate = useTranslations('mapLabels');

  return (
    <SVGOverlay
      bounds={bounds}
      attributes={{ viewBox: `0 0 ${drawnMapSize.width} ${drawnMapSize.height}`, 'aria-hidden': 'true' }}
    >
      {telAvivLabels.map(({ textKey, kind, x, y, rotation = 0 }) => {
        const { fontSize, className } = labelStyles[kind];
        const lines = translate(textKey).split('\n');
        const firstLineY = (-(lines.length - 1) / 2) * fontSize * LINE_HEIGHT;

        return (
          <text
            key={`${textKey}-${x}`}
            transform={`translate(${x} ${y}) rotate(${rotation})`}
            fontSize={fontSize}
            className={clsx('map-label', className)}
          >
            {lines.map((line, index) => (
              <tspan key={line} x={0} y={firstLineY + index * fontSize * LINE_HEIGHT}>
                {line}
              </tspan>
            ))}
          </text>
        );
      })}
    </SVGOverlay>
  );
}
