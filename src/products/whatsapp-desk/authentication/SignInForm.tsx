'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import { signIn } from './authentication-actions';

export function SignInForm() {
  const translate = useTranslations('admin.signIn');
  const [error, submitAction, isPending] = useActionState(signIn, null);

  return (
    <form action={submitAction} className="flex flex-col gap-4">
      <TextField label={translate('password')} name="password" type="password" autoComplete="current-password" required />
      {error && <Notice tone="error">{translate(`errors.${error}`)}</Notice>}
      <Button type="submit" disabled={isPending}>
        {translate('submit')}
      </Button>
    </form>
  );
}
