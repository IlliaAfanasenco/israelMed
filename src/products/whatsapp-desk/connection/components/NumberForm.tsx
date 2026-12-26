'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { SelectField } from '@/ui/SelectField';
import { TextField } from '@/ui/TextField';
import type { WhatsAppNumberFields } from '../../messaging/number-repository';
import { removeClinicNumber, saveClinicNumber, type SaveNumberResult } from '../number-actions';

interface NumberFormProps {
  /** One clinic for an existing number, or all clinics that have no number yet. */
  clinics: { id: string; name: string }[];
  number?: WhatsAppNumberFields;
}

export function NumberForm({ clinics, number }: NumberFormProps) {
  const translate = useTranslations('admin.connection');
  const [clinicId, setClinicId] = useState(clinics[0]!.id);
  const [result, setResult] = useState<SaveNumberResult | null>(null);
  const [isPending, startSaving] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const readField = (name: keyof WhatsAppNumberFields) => String(formData.get(name));
    const isNumberChanged = number && number.phoneNumberId !== readField('phoneNumberId').trim();
    if (isNumberChanged && !window.confirm(translate('changeQuestion'))) return;

    startSaving(async () => {
      const saveResult = await saveClinicNumber({
        clinicId,
        phoneNumberId: readField('phoneNumberId'),
        displayPhone: readField('displayPhone'),
        accessTokenVariable: readField('accessTokenVariable'),
      });
      setResult(saveResult);
    });
  }

  function handleRemove() {
    if (window.confirm(translate('removeQuestion'))) startSaving(() => removeClinicNumber(clinicId));
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 lg:grid-cols-2">
      {!number && (
        <SelectField
          label={translate('clinic')}
          value={clinicId}
          options={clinics.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={setClinicId}
          className="lg:col-span-2"
        />
      )}
      <TextField
        label={translate('displayPhone')}
        name="displayPhone"
        type="tel"
        dir="ltr"
        defaultValue={number?.displayPhone}
        required
      />
      <TextField
        label={translate('phoneNumberId')}
        name="phoneNumberId"
        inputMode="numeric"
        dir="ltr"
        defaultValue={number?.phoneNumberId}
        required
      />
      <TextField
        label={translate('accessTokenVariable')}
        name="accessTokenVariable"
        dir="ltr"
        defaultValue={number?.accessTokenVariable ?? 'WHATSAPP_ACCESS_TOKEN'}
        required
        className="lg:col-span-2"
      />
      <Notice className="lg:col-span-2">{translate('tokenHint')}</Notice>
      <div className="flex flex-wrap items-center justify-end gap-2 lg:col-span-2">
        {result && (
          <span role="status" className={result === 'saved' ? 'text-success' : 'text-danger'}>
            {translate(`results.${result}`)}
          </span>
        )}
        {number && (
          <Button variant="danger" onClick={handleRemove} disabled={isPending}>
            {translate('remove')}
          </Button>
        )}
        <Button type="submit" disabled={isPending}>
          {translate('save')}
        </Button>
      </div>
    </form>
  );
}
