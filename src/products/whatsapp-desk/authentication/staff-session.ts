import 'server-only';
import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from '@/i18n/navigation';
import { createSession, deleteSession, findStaffBySession, SESSION_LENGTH_IN_SECONDS } from './session-repository';
import type { StaffMember } from './staff.types';

const COOKIE_NAME = 'staff_session';

/** `cache` keeps one database query per request, however many components ask. */
const getSignedInStaff = cache(async (): Promise<StaffMember | undefined> => {
  const key = (await cookies()).get(COOKIE_NAME)?.value;
  return key ? findStaffBySession(key) : undefined;
});

/** Only for the page where a password is changed: it must open with a temporary password too. */
export async function requireSignedInStaff(): Promise<StaffMember> {
  const staff = await getSignedInStaff();
  return staff ?? redirect({ href: '/admin/sign-in', locale: await getLocale() });
}

/**
 * Every admin page and every admin action starts with this check, directly or through `clinic-access.ts`:
 * hiding a page is not protection. A person with a temporary password can only change it.
 */
export async function requireStaff(): Promise<StaffMember> {
  const staff = await requireSignedInStaff();
  if (staff.mustChangePassword) redirect({ href: '/admin/password', locale: await getLocale() });
  return staff;
}

export async function startStaffSession(accountId: string): Promise<void> {
  const key = await createSession(accountId);
  (await cookies()).set(COOKIE_NAME, key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_LENGTH_IN_SECONDS,
    path: '/',
  });
}

export async function endStaffSession(): Promise<void> {
  const cookieStore = await cookies();
  const key = cookieStore.get(COOKIE_NAME)?.value;
  if (key) await deleteSession(key);
  cookieStore.delete(COOKIE_NAME);
}
