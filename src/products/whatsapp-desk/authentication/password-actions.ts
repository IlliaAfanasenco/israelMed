'use server';

import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { hashPassword, isPasswordCorrect, MAXIMUM_PASSWORD_LENGTH } from './password-hash';
import { registerSignInAttempt } from './sign-in-attempts';
import { changeAccountAccess, findActiveAccount, newPasswordSchema } from './staff-repository';
import { requireSignedInStaff, startStaffSession } from './staff-session';

export type PasswordChangeError = 'wrongPassword' | 'wrongLength' | 'notRepeated' | 'samePassword' | 'tooManyAttempts';

/** Closes the sessions of this person on other devices and opens a new one here. */
export async function changeOwnPassword(
  _previousError: PasswordChangeError | null,
  formData: FormData,
): Promise<PasswordChangeError | null> {
  const staff = await requireSignedInStaff();
  const currentPassword = String(formData.get('currentPassword') ?? '').slice(0, MAXIMUM_PASSWORD_LENGTH);
  const newPassword = newPasswordSchema.safeParse(formData.get('newPassword'));
  if (!newPassword.success) return 'wrongLength';
  if (newPassword.data !== formData.get('repeatedPassword')) return 'notRepeated';

  // Counted apart from the sign-in: somebody who blocks the email must not stop this change
  const attempt = await registerSignInAttempt(`password-change:${staff.id}`, null);
  if (!attempt.isAllowed) return 'tooManyAttempts';
  const account = await findActiveAccount(staff.email);
  if (!account || !(await isPasswordCorrect(currentPassword, account.passwordHash))) return 'wrongPassword';
  await attempt.forget();
  if (newPassword.data === currentPassword) return 'samePassword';

  await changeAccountAccess(staff.id, {
    passwordHash: await hashPassword(newPassword.data),
    mustChangePassword: false,
    temporaryPasswordExpiresAt: null,
  });
  await startStaffSession(staff.id);
  redirect({ href: '/admin', locale: await getLocale() });
  return null;
}
