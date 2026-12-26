'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import { createStaffMember, type StaffPosition } from '../staff-actions';
import { PositionFields } from './PositionFields';
import { TemporaryPasswordDialog } from './TemporaryPasswordDialog';

interface NewStaffFormProps {
  /** Without clinics to choose from, the person becomes an operator of `clinicId`. */
  clinics?: { id: string; name: string }[];
  clinicId: string;
}

export function NewStaffForm({ clinics, clinicId }: NewStaffFormProps) {
  const translate = useTranslations('admin.staff');
  const formRef = useRef<HTMLFormElement>(null);
  const [position, setPosition] = useState<StaffPosition>({ role: 'operator', clinicId });
  const [error, setError] = useState<'invalidData' | 'emailTaken' | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);
  const [isPending, startCreating] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startCreating(async () => {
      const result = await createStaffMember({
        ...position,
        email: String(formData.get('email')),
        name: String(formData.get('name')),
      });
      if ('error' in result) return setError(result.error);
      setError(null);
      setTemporaryPassword(result.temporaryPassword);
      formRef.current?.reset();
    });
  }

  return (
    <section className="rounded-xl border border-line p-4">
      <h2 className="mb-3 font-bold">{translate(clinics ? 'addPerson' : 'addOperator')}</h2>
      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid gap-3 lg:grid-cols-2">
          <TextField label={translate('name')} name="name" minLength={2} maxLength={80} autoComplete="off" required />
          <TextField label={translate('email')} name="email" type="email" dir="ltr" autoComplete="off" required />
        </div>
        {clinics && <PositionFields position={position} clinics={clinics} onChange={setPosition} />}
        {error && <Notice tone="error">{translate(`errors.${error}`)}</Notice>}
        <Button type="submit" disabled={isPending} className="self-end">
          {translate('add')}
        </Button>
      </form>
      {temporaryPassword && (
        <TemporaryPasswordDialog password={temporaryPassword} onClose={() => setTemporaryPassword(null)} />
      )}
    </section>
  );
}
