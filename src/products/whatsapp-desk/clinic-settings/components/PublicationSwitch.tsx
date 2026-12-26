'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { ToggleSwitch } from '@/ui/ToggleSwitch';
import { changeClinicPublication } from '../clinic-settings-actions';

export function PublicationSwitch({ clinicId, isPublished }: { clinicId: string; isPublished: boolean }) {
  const translate = useTranslations('admin.clinicSettings');
  const [isPending, startChanging] = useTransition();

  return (
    <section className="rounded-xl border border-line px-4 py-3">
      <ToggleSwitch
        label={translate('published')}
        isOn={isPublished}
        isDisabled={isPending}
        onChange={(isOn) => startChanging(() => changeClinicPublication(clinicId, isOn))}
      />
      <p className="text-sm text-muted">{translate('publishedHint')}</p>
    </section>
  );
}
