'use client';

import clsx from 'clsx';
import { Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { useSavedClinics } from './use-saved-clinics';

export function SaveClinicButton({ clinic }: { clinic: Clinic }) {
  const translate = useTranslations('clinic');
  const { savedClinicIds, toggleSaved } = useSavedClinics();
  const isSaved = savedClinicIds.includes(clinic.id);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={translate('save', { name: clinic.name })}
      onClick={() => toggleSaved(clinic.id)}
      className="flex size-11 shrink-0 lg:size-8 items-center justify-center rounded-lg hover:bg-brand-soft"
    >
      <Heart className={clsx('size-5 lg:size-4.5', isSaved && 'fill-brand text-brand')} aria-hidden="true" />
    </button>
  );
}
