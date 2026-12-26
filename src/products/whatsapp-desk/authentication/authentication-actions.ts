'use server';

import { getLocale } from 'next-intl/server';
import { environment } from '@/config/environment';
import { redirect } from '@/i18n/navigation';
import { endAdministratorSession, startAdministratorSession } from './administrator-session';
import { areSecretsEqual } from './session-token';
import { areSignInAttemptsExhausted, recordFailedSignIn } from './sign-in-attempts';

export type SignInError = 'wrongPassword' | 'tooManyAttempts';

export async function signIn(_previousError: SignInError | null, formData: FormData): Promise<SignInError | null> {
  if (areSignInAttemptsExhausted()) return 'tooManyAttempts';

  const typedPassword = String(formData.get('password') ?? '');
  if (!environment.ADMIN_PASSWORD || !areSecretsEqual(typedPassword, environment.ADMIN_PASSWORD)) {
    recordFailedSignIn();
    return 'wrongPassword';
  }

  await startAdministratorSession();
  redirect({ href: '/admin', locale: await getLocale() });
  return null;
}

export async function signOut(): Promise<void> {
  await endAdministratorSession();
  redirect({ href: '/admin/sign-in', locale: await getLocale() });
}
