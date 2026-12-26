'use server';

import { getLocale } from 'next-intl/server';
import { headers } from 'next/headers';
import { environment } from '@/config/environment';
import { redirect } from '@/i18n/navigation';
import { forgetChosenClinic } from './clinic-access';
import { isPasswordCorrect, MAXIMUM_PASSWORD_LENGTH, pretendToCheckPassword } from './password-hash';
import { registerSignInAttempt } from './sign-in-attempts';
import { emailSchema, findActiveAccount } from './staff-repository';
import { endStaffSession, startStaffSession } from './staff-session';

export interface SignInFailure {
  error: 'wrongCredentials' | 'tooManyAttempts' | 'temporaryPasswordExpired';
  /** Put back into the form, so only the password has to be typed again. */
  email: string;
}

export async function signIn(_previousFailure: SignInFailure | null, formData: FormData): Promise<SignInFailure | null> {
  const typedEmail = String(formData.get('email') ?? '').slice(0, 200);
  const password = String(formData.get('password') ?? '').slice(0, MAXIMUM_PASSWORD_LENGTH);
  const email = emailSchema.safeParse(typedEmail).data;
  // The same answer for a wrong password, an unknown email and a switched-off account
  const wrongCredentials: SignInFailure = { error: 'wrongCredentials', email: typedEmail };

  const attempt = await registerSignInAttempt(email ?? typedEmail, await getIpAddress());
  if (!attempt.isAllowed) return { error: 'tooManyAttempts', email: typedEmail };

  const account = email ? await findActiveAccount(email) : undefined;
  const isCorrect = account
    ? await isPasswordCorrect(password, account.passwordHash)
    : await pretendToCheckPassword(password);
  if (!account || !isCorrect) return wrongCredentials;

  await attempt.forget();
  // Only somebody who knows the password can see this answer
  if (account.temporaryPasswordExpiresAt && account.temporaryPasswordExpiresAt <= new Date()) {
    return { error: 'temporaryPasswordExpired', email: typedEmail };
  }
  await startStaffSession(account.id);
  redirect({ href: '/admin', locale: await getLocale() });
  return null;
}

export async function signOut(): Promise<void> {
  await endStaffSession();
  await forgetChosenClinic();
  redirect({ href: '/admin/sign-in', locale: await getLocale() });
}

/**
 * The last address in the list is added by our own proxy, the earlier ones can be invented by the visitor.
 * Without a trusted proxy the whole header can be invented, so it is not used.
 */
async function getIpAddress(): Promise<string | null> {
  if (!environment.TRUST_PROXY) return null;
  const forwardedFor = (await headers()).get('x-forwarded-for') ?? '';
  return forwardedFor.split(',').at(-1)?.trim() || null;
}
