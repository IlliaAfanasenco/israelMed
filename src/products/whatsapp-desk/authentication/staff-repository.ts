import 'server-only';
import { and, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { database } from '@/core/database/client';
import { staffAccounts, staffSessions } from '@/core/database/schema';
import { hashPassword, MAXIMUM_PASSWORD_LENGTH, MINIMUM_PASSWORD_LENGTH } from './password-hash';
import type { StaffAccount } from './staff.types';

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(200));
export const staffNameSchema = z.string().trim().min(2).max(80);
export const newPasswordSchema = z.string().min(MINIMUM_PASSWORD_LENGTH).max(MAXIMUM_PASSWORD_LENGTH);

const newAdministratorSchema = z.object({ email: emailSchema, name: staffNameSchema, password: newPasswordSchema });

export async function hasStaffAccounts(): Promise<boolean> {
  return (await database.$count(staffAccounts)) > 0;
}

export async function findActiveAccount(email: string): Promise<StaffAccount | undefined> {
  const [account] = await database
    .select()
    .from(staffAccounts)
    .where(and(eq(staffAccounts.email, email), eq(staffAccounts.isActive, true)));
  return account;
}

/** Returns false when the email is already used. Called only from the `admin:create` command. */
export async function createPlatformAdministrator(input: z.input<typeof newAdministratorSchema>): Promise<boolean> {
  const { email, name, password } = newAdministratorSchema.parse(input);
  const createdAccounts = await database
    .insert(staffAccounts)
    .values({
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: await hashPassword(password),
      role: 'platformAdministrator',
      clinicId: null,
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: staffAccounts.email })
    .returning({ id: staffAccounts.id });
  return createdAccounts.length > 0;
}

export type AccountChanges = Partial<Pick<StaffAccount, 'role' | 'clinicId' | 'isActive' | 'passwordHash'>>;
export type AccountChangeResult = 'changed' | 'notFound' | 'lastPlatformAdministrator';

/**
 * Changes what a person may do and ends all their sessions at once.
 * The last active platform administrator cannot be switched off or get another role.
 */
export async function changeAccountAccess(accountId: string, changes: AccountChanges): Promise<AccountChangeResult> {
  return database.transaction(async (transaction) => {
    const [account] = await transaction.select().from(staffAccounts).where(eq(staffAccounts.id, accountId));
    if (!account) return 'notFound';

    const isActiveAdministrator = ({ role, isActive }: Pick<StaffAccount, 'role' | 'isActive'>) =>
      role === 'platformAdministrator' && isActive;
    if (isActiveAdministrator(account) && !isActiveAdministrator({ ...account, ...changes })) {
      const otherAdministratorCount = await transaction.$count(
        staffAccounts,
        and(
          eq(staffAccounts.role, 'platformAdministrator'),
          eq(staffAccounts.isActive, true),
          ne(staffAccounts.id, accountId),
        ),
      );
      if (otherAdministratorCount === 0) return 'lastPlatformAdministrator';
    }

    await transaction.update(staffAccounts).set(changes).where(eq(staffAccounts.id, accountId));
    await transaction.delete(staffSessions).where(eq(staffSessions.accountId, accountId));
    return 'changed';
  });
}
