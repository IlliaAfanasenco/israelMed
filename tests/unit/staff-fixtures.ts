import { fakeRequest } from './fake-request';
import { database } from '@/core/database/client';
import { staffAccounts } from '@/core/database/schema';
import { createSession } from '@/products/whatsapp-desk/authentication/session-repository';
import type { StaffRole } from '@/products/whatsapp-desk/authentication/staff.types';

export const clinicA = 'cedar-dental-studio';
export const clinicB = 'palm-dental-center';

const accounts: { id: string; role: StaffRole; clinicId: string | null }[] = [
  { id: 'platform', role: 'platformAdministrator', clinicId: null },
  { id: 'administratorA', role: 'clinicAdministrator', clinicId: clinicA },
  { id: 'operatorA', role: 'operator', clinicId: clinicA },
  { id: 'administratorB', role: 'clinicAdministrator', clinicId: clinicB },
  { id: 'operatorB', role: 'operator', clinicId: clinicB },
];

/** One platform administrator, and an administrator and an operator in each of two clinics. */
export async function addStaff(): Promise<void> {
  await database.insert(staffAccounts).values(
    accounts.map((account) => ({
      ...account,
      email: `${account.id}@example.com`.toLowerCase(),
      name: account.id,
      passwordHash: 'not used here',
      createdAt: new Date(),
    })),
  );
}

/** A platform administrator also needs a chosen clinic. */
export async function signInAs(accountId: string, chosenClinicId?: string): Promise<void> {
  fakeRequest.cookies.clear();
  fakeRequest.cookies.set('staff_session', await createSession(accountId));
  if (chosenClinicId) fakeRequest.cookies.set('desk_clinic', chosenClinicId);
}
