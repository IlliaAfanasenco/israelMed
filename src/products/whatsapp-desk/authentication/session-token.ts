import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_LENGTH_IN_SECONDS = 60 * 60 * 12;

function signExpiry(expiresAt: string, secret: string): string {
  return createHmac('sha256', secret).update(`admin:${expiresAt}`).digest('hex');
}

/** Compares secrets in constant time. Hashing first makes both values the same length. */
export function areSecretsEqual(first: string, second: string): boolean {
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(first), hash(second));
}

/** The token is "<expiry time>.<signature>", so sessions need no storage. */
export function createSessionToken(secret: string, moment: Date): string {
  const expiresAt = String(moment.getTime() + SESSION_LENGTH_IN_SECONDS * 1000);
  return `${expiresAt}.${signExpiry(expiresAt, secret)}`;
}

export function isSessionTokenValid(token: string | undefined, secret: string, moment: Date): boolean {
  const [expiresAt, signature] = token?.split('.') ?? [];
  if (!expiresAt || !signature) return false;
  return areSecretsEqual(signature, signExpiry(expiresAt, secret)) && Number(expiresAt) > moment.getTime();
}
