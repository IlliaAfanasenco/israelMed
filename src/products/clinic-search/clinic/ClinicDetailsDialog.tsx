'use client';

import { CalendarDays } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Notice } from '@/ui/Notice';
import type { ClinicSearchResult } from '../filters/search-clinics';
import { SaveClinicButton } from '../saved/SaveClinicButton';
import { ClinicFacts } from './ClinicFacts';
import { ClinicAddress, RatingAndDistance } from './ClinicSummaryLines';
import { OpeningStatusLabel } from './OpeningStatusLabel';

interface ClinicDetailsDialogProps {
  result: ClinicSearchResult;
  onRequestAppointment: () => void;
  onClose: () => void;
}

export function ClinicDetailsDialog({ result, onRequestAppointment, onClose }: ClinicDetailsDialogProps) {
  const translate = useTranslations();
  const { clinic, openingStatus } = result;

  return (
    <Dialog
      title={clinic.name}
      onClose={onClose}
      headerAction={<SaveClinicButton clinic={clinic} />}
      footer={
        <Button onClick={onRequestAppointment}>
          <CalendarDays className="size-5" aria-hidden="true" />
          {translate('booking.title')}
        </Button>
      }
    >
      <Image
        src={clinic.photoUrl}
        alt=""
        width={633}
        height={472}
        sizes="30rem"
        className="aspect-[9/4] w-full rounded-xl object-cover"
      />
      <div className="my-3 flex flex-col gap-1">
        <RatingAndDistance result={result} />
        <ClinicAddress result={result} />
        <OpeningStatusLabel status={openingStatus} />
        <Link href={`/clinics/${clinic.id}`} className="w-fit font-semibold text-brand underline-offset-4 hover:underline">
          {translate('clinic.openPage')}
        </Link>
      </div>
      <ClinicFacts clinic={clinic} />
      <Notice className="mt-3">{translate('common.demoClinics')}</Notice>
    </Dialog>
  );
}
