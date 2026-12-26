'use client';

import clsx from 'clsx';
import { ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { CompareCheckbox } from '../comparison/CompareCheckbox';
import type { ClinicSearchResult } from '../filters/search-clinics';
import { SaveClinicButton } from '../saved/SaveClinicButton';
import { ClinicAddress, RatingAndDistance } from './ClinicSummaryLines';
import { OpeningStatusLabel } from './OpeningStatusLabel';
import { TreatmentTags } from './TreatmentTags';

interface ClinicCardProps {
  result: ClinicSearchResult;
  onOpen: () => void;
  onHoverChange?: (isHovered: boolean) => void;
  /** The clinic is chosen on the map. */
  isSelected?: boolean;
}

/**
 * The clinic name is a button stretched over the whole card, so a press anywhere opens the details.
 * The heart and "Compare" lie above it and work on their own.
 */
export function ClinicCard({ result, onOpen, onHoverChange, isSelected = false }: ClinicCardProps) {
  const translate = useTranslations('clinic');
  const { clinic, openingStatus } = result;

  return (
    <article
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={clsx(
        'group relative isolate grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 border-s-3 border-b border-b-line px-3 py-3 transition-colors sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-x-4 lg:grid-cols-[11rem_minmax(0,1fr)] lg:ps-[1.0625rem] lg:pe-5',
        isSelected ? 'border-s-brand bg-[#e9f1fe]' : 'border-s-transparent hover:bg-surface',
      )}
    >
      <Image
        src={clinic.photoUrl}
        alt=""
        width={633}
        height={472}
        sizes="(min-width: 640px) 13rem, 6rem"
        className="aspect-square w-full self-start rounded-xl object-cover sm:row-span-2 sm:aspect-[4/3]"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="heading-tight pt-1 text-lg leading-tight font-bold lg:text-base">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={onOpen}
              className="text-start after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-brand"
            >
              {clinic.name}
            </button>
          </h2>
          <div className="relative z-10">
            <SaveClinicButton clinic={clinic} />
          </div>
        </div>
        <RatingAndDistance result={result} />
        <ClinicAddress result={result} />
        <div className="mt-0.5">
          <TreatmentTags treatments={clinic.treatments} />
        </div>
      </div>
      <div className="col-span-2 flex items-center gap-x-4 self-end pt-1 sm:col-span-1 sm:col-start-2">
        <OpeningStatusLabel status={openingStatus} />
        <div className="relative z-10">
          <CompareCheckbox clinic={clinic} />
        </div>
        <span
          aria-hidden="true"
          className="ms-auto flex shrink-0 items-center gap-0.5 font-semibold text-brand group-hover:underline"
        >
          <span className="max-sm:hidden">{translate('view')}</span>
          <ChevronRight className="size-5 lg:size-4 rtl:rotate-180" />
        </span>
      </div>
    </article>
  );
}
