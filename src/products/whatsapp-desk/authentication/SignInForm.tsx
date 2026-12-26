'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import { signIn } from './authentication-actions';

export function SignInForm() {
  const translate = useTranslations('admin.signIn');
  const [failure, submitAction, isPending] = useActionState(signIn, null);

  return (
    <form action={submitAction} className="flex flex-col gap-4">
      <TextField
        key={failure?.email}
        label={translate('email')}
        name="email"
        type="email"
        dir="ltr"
        autoComplete="username"
        defaultValue={failure?.email}
        required
      />
      <TextField label={translate('password')} name="password" type="password" dir="ltr" autoComplete="current-password" required />
      {failure && <Notice tone="error">{translate(`errors.${failure.error}`)}</Notice>}
      <Button type="submit" disabled={isPending}>
        {translate('submit')}
      </Button>
    </form>
  );
}
