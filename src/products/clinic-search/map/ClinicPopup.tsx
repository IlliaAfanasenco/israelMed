'use client';

import { X } from 'lucide-react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Popup } from 'react-leaflet';
import { getTextDirection } from '@/i18n/routing';
import { RatingAndDistance } from '../clinic/ClinicSummaryLines';
import { OpeningStatusLabel } from '../clinic/OpeningStatusLabel';
import type { ClinicSearchResult } from '../filters/search-clinics';

interface ClinicPopupProps {
  result: ClinicSearchResult;
  onClose: () => void;
  onOpenDetails: () => void;
}

const PIN_HEIGHT_IN_PIXELS = 32;

export function ClinicPopup({ result, onClose, onOpenDetails }: ClinicPopupProps) {
  const translate = useTranslations('common');
  const locale = useLocale();
  const { clinic, openingStatus } = result;

  return (
    <Popup
      position={[clinic.location.latitude, clinic.location.longitude]}
      offset={[0, -PIN_HEIGHT_IN_PIXELS]}
      maxWidth={440}
      closeButton={false}
      closeOnClick={false}
      autoPanPadding={[12, 12]}
      className="clinic-popup"
    >
      <div dir={getTextDirection(locale)} className="flex items-start p-2 text-xs text-ink">
        <button type="button" onClick={onOpenDetails} className="flex items-center gap-3 text-start">
          <Image
            src={clinic.photoUrl}
            alt=""
            width={72}
            height={72}
            className="size-14 rounded-lg object-cover"
          />
          <span className="flex flex-col gap-0.5 whitespace-nowrap">
            <strong className="text-sm">{clinic.name}</strong>
            <RatingAndDistance result={result} />
            <OpeningStatusLabel status={openingStatus} />
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={translate('close')}
          className="flex size-11 shrink-0 lg:size-8 items-center justify-center rounded-lg hover:bg-surface"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </Popup>
  );
}
