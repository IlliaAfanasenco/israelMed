import 'server-only';
import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { environment } from '@/config/environment';
import { redirect } from '@/i18n/navigation';
import { createSessionToken, isSessionTokenValid, SESSION_LENGTH_IN_SECONDS } from './session-token';

const COOKIE_NAME = 'administrator_session';

export function isAdministratorConfigured(): boolean {
  return Boolean(environment.ADMIN_PASSWORD && environment.ADMIN_SESSION_SECRET);
}

export async function isAdministratorSignedIn(): Promise<boolean> {
  const secret = environment.ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const cookieStore = await cookies();
  return isSessionTokenValid(cookieStore.get(COOKIE_NAME)?.value, secret, new Date());
}

/** Call it at the start of every admin page and every admin action: hiding a page is not protection. */
export async function requireAdministrator(): Promise<void> {
  if (await isAdministratorSignedIn()) return;
  redirect({ href: '/admin/sign-in', locale: await getLocale() });
}

export async function startAdministratorSession(): Promise<void> {
  const secret = environment.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not set');

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, createSessionToken(secret, new Date()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_LENGTH_IN_SECONDS,
    path: '/',
  });
}

export async function endAdministratorSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
