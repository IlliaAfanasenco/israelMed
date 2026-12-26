'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition, type FormEvent } from 'react';
import { healthFundIds, spokenLanguageIds, treatmentIds, type Clinic } from '@/core/clinics/clinic.types';
import { Button } from '@/ui/Button';
import { CheckboxGroup } from '@/ui/CheckboxGroup';
import { saveClinicSettings, type ClinicSettings } from '../clinic-settings-actions';
import { WeeklyHoursFields } from './WeeklyHoursFields';

export function ClinicSettingsForm({ clinic }: { clinic: Clinic }) {
  const translate = useTranslations();
  const [settings, setSettings] = useState<ClinicSettings>({
    weeklyHours: clinic.weeklyHours,
    treatments: clinic.treatments,
    healthFunds: clinic.healthFunds,
    languages: clinic.languages,
  });
  const [message, setMessage] = useState<'saved' | 'invalid' | null>(null);
  const [isPending, startSaving] = useTransition();

  function change(changes: Partial<ClinicSettings>) {
    setSettings({ ...settings, ...changes });
    setMessage(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    startSaving(async () => setMessage((await saveClinicSettings(clinic.id, settings)) ? 'saved' : 'invalid'));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-xl border border-line p-4">
      <div className="grid gap-6 lg:grid-cols-2">
        <WeeklyHoursFields weeklyHours={settings.weeklyHours} onChange={(weeklyHours) => change({ weeklyHours })} />
        <div className="flex flex-col gap-5">
          <CheckboxGroup
            label={translate('clinic.treatments')}
            options={treatmentIds.map((id) => ({ value: id, label: translate(`treatments.${id}`) }))}
            values={settings.treatments}
            onChange={(treatments) => change({ treatments })}
          />
          <CheckboxGroup
            label={translate('clinic.healthFunds')}
            options={healthFundIds.map((id) => ({ value: id, label: translate(`healthFunds.${id}`) }))}
            values={settings.healthFunds}
            onChange={(healthFunds) => change({ healthFunds })}
          />
          <CheckboxGroup
            label={translate('clinic.languages')}
            options={spokenLanguageIds.map((id) => ({ value: id, label: translate(`spokenLanguages.${id}`) }))}
            values={settings.languages}
            onChange={(languages) => change({ languages })}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <span role="status" className={message === 'invalid' ? 'text-danger' : 'text-success'}>
          {message && translate(`admin.clinicSettings.${message}`)}
        </span>
        <Button type="submit" disabled={isPending}>
          {translate('admin.clinicSettings.save')}
        </Button>
      </div>
    </form>
  );
}
