'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import { changeOwnPassword } from './password-actions';

export function PasswordForm({ minimumLength }: { minimumLength: number }) {
  const translate = useTranslations('admin.password');
  const [error, submitAction, isPending] = useActionState(changeOwnPassword, null);
  const fieldProps = { type: 'password', dir: 'ltr', required: true } as const;

  return (
    <form action={submitAction} className="flex flex-col gap-4">
      <TextField label={translate('current')} name="currentPassword" autoComplete="current-password" {...fieldProps} />
      <TextField
        label={translate('new', { length: minimumLength })}
        name="newPassword"
        autoComplete="new-password"
        minLength={minimumLength}
        {...fieldProps}
      />
      <TextField label={translate('repeat')} name="repeatedPassword" autoComplete="new-password" {...fieldProps} />
      {error && <Notice tone="error">{translate(`errors.${error}`, { length: minimumLength })}</Notice>}
      <Button type="submit" disabled={isPending}>
        {translate('save')}
      </Button>
    </form>
  );
}
