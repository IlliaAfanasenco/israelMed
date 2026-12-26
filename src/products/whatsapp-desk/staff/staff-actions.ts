'use server';

import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { staffRoles } from '@/core/database/schema';
import { requirePlatformAdministrator, requireStaffManager } from '../authentication/clinic-access';
import { hashPassword } from '../authentication/password-hash';
import {
  changeAccountAccess,
  createAccount,
  emailSchema,
  staffNameSchema,
  type AccountChangeResult,
} from '../authentication/staff-repository';
import { createTemporaryPassword } from './temporary-password';

const positionSchema = z
  .object({ role: z.enum(staffRoles), clinicId: z.string().nullable() })
  .refine(({ role, clinicId }) => (role === 'platformAdministrator') === (clinicId === null));
const newStaffSchema = z.object({ email: emailSchema, name: staffNameSchema });

export type StaffPosition = z.infer<typeof positionSchema>;
export type NewStaffResult = { temporaryPassword: string } | { error: 'invalidData' | 'emailTaken' };

async function parsePosition(input: StaffPosition): Promise<StaffPosition | null> {
  const position = positionSchema.safeParse(input);
  if (!position.success) return null;
  const { clinicId } = position.data;
  return clinicId === null || (await getClinicsByIds([clinicId])).length > 0 ? position.data : null;
}

/** The answer contains the temporary password. It cannot be read again later. */
export async function createStaffMember(
  input: { email: string; name: string } & StaffPosition,
): Promise<NewStaffResult> {
  const { managedStaff } = await requireStaffManager();
  const person = newStaffSchema.safeParse(input);
  const position = await parsePosition({ role: input.role, clinicId: input.clinicId });
  // The form of a clinic administrator never sends this, so the request is forged
  if (
    managedStaff !== 'everybody' &&
    (position?.role !== 'operator' || position.clinicId !== managedStaff.operatorsOfClinicId)
  ) {
    notFound();
  }
  if (!person.success || !position) return { error: 'invalidData' };

  const temporaryPassword = createTemporaryPassword();
  const isCreated = await createAccount({
    ...person.data,
    ...position,
    passwordHash: await hashPassword(temporaryPassword),
    mustChangePassword: true,
  });
  if (!isCreated) return { error: 'emailTaken' };
  revalidatePath('/', 'layout');
  return { temporaryPassword };
}

/** Returns null when this person cannot be managed or does not exist. */
export async function resetStaffPassword(accountId: string): Promise<string | null> {
  const { managedStaff } = await requireStaffManager();
  const temporaryPassword = createTemporaryPassword();
  const changes = { passwordHash: await hashPassword(temporaryPassword), mustChangePassword: true };
  const result = await changeAccountAccess(z.string().parse(accountId), changes, managedStaff);
  revalidatePath('/', 'layout');
  return result === 'changed' ? temporaryPassword : null;
}

export async function changeStaffActivity(accountId: string, isActive: boolean): Promise<AccountChangeResult> {
  const { managedStaff } = await requireStaffManager();
  const changes = { isActive: z.boolean().parse(isActive) };
  const result = await changeAccountAccess(z.string().parse(accountId), changes, managedStaff);
  revalidatePath('/', 'layout');
  return result;
}

export async function changeStaffPosition(
  accountId: string,
  input: StaffPosition,
): Promise<AccountChangeResult | 'invalidData'> {
  await requirePlatformAdministrator();
  const position = await parsePosition(input);
  if (!position) return 'invalidData';

  const result = await changeAccountAccess(z.string().parse(accountId), position);
  revalidatePath('/', 'layout');
  return result;
}
