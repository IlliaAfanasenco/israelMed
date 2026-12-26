import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, isNull, lte, or } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { staffAccounts, staffSessions } from '@/core/database/schema';
import type { StaffMember } from './staff.types';

export const SESSION_LENGTH_IN_SECONDS = 60 * 60 * 12;

const hashKey = (key: string) => createHash('sha256').update(key).digest('hex');

/** Returns the key for the cookie. The database keeps only its hash. */
export async function createSession(accountId: string): Promise<string> {
  const key = randomBytes(32).toString('base64url');
  const now = new Date();

  await database.delete(staffSessions).where(lte(staffSessions.expiresAt, now));
  await database.insert(staffSessions).values({
    keyHash: hashKey(key),
    accountId,
    expiresAt: new Date(now.getTime() + SESSION_LENGTH_IN_SECONDS * 1000),
    createdAt: now,
  });
  return key;
}

/** Reads the account again on every request, so a changed role works immediately. */
export async function findStaffBySession(key: string): Promise<StaffMember | undefined> {
  const now = new Date();
  const [staff] = await database
    .select({
      id: staffAccounts.id,
      email: staffAccounts.email,
      name: staffAccounts.name,
      role: staffAccounts.role,
      clinicId: staffAccounts.clinicId,
      mustChangePassword: staffAccounts.mustChangePassword,
    })
    .from(staffSessions)
    .innerJoin(staffAccounts, eq(staffAccounts.id, staffSessions.accountId))
    .where(
      and(
        eq(staffSessions.keyHash, hashKey(key)),
        gt(staffSessions.expiresAt, now),
        eq(staffAccounts.isActive, true),
        // A session opened just before a temporary password expires must not outlive it
        or(isNull(staffAccounts.temporaryPasswordExpiresAt), gt(staffAccounts.temporaryPasswordExpiresAt, now)),
      ),
    );
  return staff;
}

export async function deleteSession(key: string): Promise<void> {
  await database.delete(staffSessions).where(eq(staffSessions.keyHash, hashKey(key)));
}
