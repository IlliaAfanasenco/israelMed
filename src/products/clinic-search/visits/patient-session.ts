import 'server-only';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'patient_session';
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Patients have no accounts: a random cookie links their visits to this browser. */
export async function getPatientSessionId(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

/** Can be called only from a server action, because it may set a cookie. */
export async function getOrCreatePatientSessionId(): Promise<string> {
  const existingId = await getPatientSessionId();
  if (existingId) return existingId;

  const newId = crypto.randomUUID();
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, newId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ONE_YEAR_IN_SECONDS,
    path: '/',
  });
  return newId;
}
