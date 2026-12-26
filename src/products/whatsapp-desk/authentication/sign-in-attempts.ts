import 'server-only';
import { createHash } from 'node:crypto';
import { and, eq, gt, inArray, lte } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { signInAttempts } from '@/core/database/schema';

const BLOCK_LENGTH_IN_MS = 15 * 60 * 1000;
export const MAXIMUM_ATTEMPTS_PER_EMAIL = 10;
/** Higher, because everybody in one clinic usually has the same address. */
export const MAXIMUM_ATTEMPTS_PER_IP = 30;

const hashSubject = (kind: 'email' | 'ip', value: string) =>
  createHash('sha256').update(`${kind}:${value}`).digest('hex');

export interface SignInAttempt {
  isAllowed: boolean;
  /** Call it after a correct password: successful sign-ins do not count. */
  forget: () => Promise<void>;
}

/**
 * Counts an attempt before the password is checked, so many requests sent at once cannot pass the limit.
 * Failures are counted separately for the email and for the IP address. The address is null when it is not reliable.
 * Only new sign-ins are refused: sessions that are already open keep working.
 */
export async function registerSignInAttempt(email: string, ipAddress: string | null): Promise<SignInAttempt> {
  const now = new Date();
  const blockStart = new Date(now.getTime() - BLOCK_LENGTH_IN_MS);
  const limits = [
    { subjectHash: hashSubject('email', email), maximum: MAXIMUM_ATTEMPTS_PER_EMAIL },
    ...(ipAddress ? [{ subjectHash: hashSubject('ip', ipAddress), maximum: MAXIMUM_ATTEMPTS_PER_IP }] : []),
  ];
  const attempts = limits.map(({ subjectHash }) => ({ id: crypto.randomUUID(), subjectHash, createdAt: now }));
  const forget = async () => {
    const ids = attempts.map(({ id }) => id);
    await database.delete(signInAttempts).where(inArray(signInAttempts.id, ids));
  };

  await database.delete(signInAttempts).where(lte(signInAttempts.createdAt, blockStart));
  await database.insert(signInAttempts).values(attempts);

  const counts = await Promise.all(
    limits.map(({ subjectHash }) =>
      database.$count(
        signInAttempts,
        and(eq(signInAttempts.subjectHash, subjectHash), gt(signInAttempts.createdAt, blockStart)),
      ),
    ),
  );
  const isAllowed = counts.every((count, index) => count <= limits[index]!.maximum);
  // Otherwise every new try would make the block longer
  if (!isAllowed) await forget();
  return { isAllowed, forget };
}

/** Opens the sign-in again for one email, or for everybody. Called only from the `admin:unlock` command. */
export async function forgetSignInAttempts(email?: string): Promise<number> {
  const deletedAttempts = await database
    .delete(signInAttempts)
    .where(email ? eq(signInAttempts.subjectHash, hashSubject('email', email)) : undefined)
    .returning({ id: signInAttempts.id });
  return deletedAttempts.length;
}
