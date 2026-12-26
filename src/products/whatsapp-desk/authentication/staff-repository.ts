import 'server-only';
import { and, asc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { database } from '@/core/database/client';
import { clinics, staffAccounts, staffSessions } from '@/core/database/schema';
import { hashPassword, MAXIMUM_PASSWORD_LENGTH, MINIMUM_PASSWORD_LENGTH } from './password-hash';
import type { StaffAccount } from './staff.types';

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(200));
export const staffNameSchema = z.string().trim().min(2).max(80);
export const newPasswordSchema = z.string().min(MINIMUM_PASSWORD_LENGTH).max(MAXIMUM_PASSWORD_LENGTH);

const newAdministratorSchema = z.object({ email: emailSchema, name: staffNameSchema, password: newPasswordSchema });

/**
 * Whose accounts a person manages. A clinic administrator manages only the operators of the own clinic:
 * not administrators, not other clinics and not the own account.
 */
export type ManagedStaff = 'everybody' | { operatorsOfClinicId: string };

const isManaged = (managedStaff: ManagedStaff) =>
  managedStaff === 'everybody'
    ? undefined
    : and(eq(staffAccounts.role, 'operator'), eq(staffAccounts.clinicId, managedStaff.operatorsOfClinicId));

export async function hasStaffAccounts(): Promise<boolean> {
  return (await database.$count(staffAccounts)) > 0;
}

/** The password hashes are not read: this list goes to the browser. */
export async function getManagedStaff(managedStaff: ManagedStaff) {
  return database
    .select({
      id: staffAccounts.id,
      email: staffAccounts.email,
      name: staffAccounts.name,
      role: staffAccounts.role,
      clinicId: staffAccounts.clinicId,
      clinicName: clinics.name,
      isActive: staffAccounts.isActive,
      mustChangePassword: staffAccounts.mustChangePassword,
      temporaryPasswordExpiresAt: staffAccounts.temporaryPasswordExpiresAt,
    })
    .from(staffAccounts)
    .leftJoin(clinics, eq(clinics.id, staffAccounts.clinicId))
    .where(isManaged(managedStaff))
    .orderBy(asc(clinics.sortOrder), asc(staffAccounts.role), asc(staffAccounts.name));
}

export async function findActiveAccount(email: string): Promise<StaffAccount | undefined> {
  const [account] = await database
    .select()
    .from(staffAccounts)
    .where(and(eq(staffAccounts.email, email), eq(staffAccounts.isActive, true)));
  return account;
}

export type NewAccount = Pick<
  StaffAccount,
  'email' | 'name' | 'role' | 'clinicId' | 'passwordHash' | 'mustChangePassword' | 'temporaryPasswordExpiresAt'
>;

/** Returns false when the email is already used. */
export async function createAccount(account: NewAccount): Promise<boolean> {
  const createdAccounts = await database
    .insert(staffAccounts)
    .values({ ...account, id: crypto.randomUUID(), createdAt: new Date() })
    .onConflictDoNothing({ target: staffAccounts.email })
    .returning({ id: staffAccounts.id });
  return createdAccounts.length > 0;
}

/** Called only from the `admin:create` command. Returns false when the email is already used. */
export async function createPlatformAdministrator(input: z.input<typeof newAdministratorSchema>): Promise<boolean> {
  const { email, name, password } = newAdministratorSchema.parse(input);
  return createAccount({
    email,
    name,
    role: 'platformAdministrator',
    clinicId: null,
    passwordHash: await hashPassword(password),
    mustChangePassword: false,
    temporaryPasswordExpiresAt: null,
  });
}

export type AccountChanges = Partial<
  Pick<
    StaffAccount,
    'role' | 'clinicId' | 'isActive' | 'passwordHash' | 'mustChangePassword' | 'temporaryPasswordExpiresAt'
  >
>;
export type AccountChangeResult = 'changed' | 'notFound' | 'lastPlatformAdministrator';

/**
 * Changes what a person may do and ends all their sessions at once.
 * An account outside `managedStaff` gives the same answer as one that does not exist.
 * The last active platform administrator cannot be switched off or get another role.
 */
export async function changeAccountAccess(
  accountId: string,
  changes: AccountChanges,
  managedStaff: ManagedStaff = 'everybody',
): Promise<AccountChangeResult> {
  return database.transaction(async (transaction) => {
    const [account] = await transaction
      .select()
      .from(staffAccounts)
      .where(and(eq(staffAccounts.id, accountId), isManaged(managedStaff)));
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
