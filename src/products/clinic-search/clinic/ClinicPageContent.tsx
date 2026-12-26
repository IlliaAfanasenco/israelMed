'use client';

import { CalendarDays } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { cities } from '@/core/clinics/cities';
import type { Clinic } from '@/core/clinics/clinic.types';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { describeClinic } from '../filters/search-clinics';
import { SaveClinicButton } from '../saved/SaveClinicButton';
import { useCurrentMoment } from '../use-current-moment';
import { ClinicDialogs } from './ClinicDialogs';
import { ClinicFacts } from './ClinicFacts';
import { ClinicAddress, RatingAndDistance } from './ClinicSummaryLines';
import { OpeningStatusLabel } from './OpeningStatusLabel';
import { useClinicDialogs } from './use-clinic-dialogs';

interface ClinicPageContentProps {
  clinic: Clinic;
  loadedAt: Date;
}

export function ClinicPageContent({ clinic, loadedAt }: ClinicPageContentProps) {
  const translate = useTranslations();
  const moment = useCurrentMoment(loadedAt);
  const dialogs = useClinicDialogs();
  const result = describeClinic(clinic, { moment, startPoint: cities[clinic.cityId].center });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Image
        src={clinic.photoUrl}
        alt=""
        width={633}
        height={472}
        sizes="(min-width: 1024px) 40rem, 100vw"
        loading="eager"
        className="aspect-[4/3] w-full rounded-2xl object-cover"
      />
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <h1 className="heading-tight text-2xl font-bold">{clinic.name}</h1>
          <SaveClinicButton clinic={clinic} />
        </div>
        <div className="flex flex-col gap-1">
          <RatingAndDistance result={result} />
          <ClinicAddress result={result} />
          <OpeningStatusLabel status={result.openingStatus} />
        </div>
        <Button className="self-start" onClick={() => dialogs.openBooking(result)}>
          <CalendarDays className="size-5" aria-hidden="true" />
          {translate('booking.title')}
        </Button>
        <ClinicFacts clinic={clinic} />
        <Notice>{translate('common.demoClinics')}</Notice>
      </div>
      <ClinicDialogs dialogs={dialogs} />
    </div>
  );
}
