import { asc, eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeRequest, RedirectError } from './fake-request';
import { addStaff, clinicA, clinicB, signInAs } from './staff-fixtures';
import { database } from '@/core/database/client';
import { conversationViews, staffAccounts } from '@/core/database/schema';
import { signIn } from '@/products/whatsapp-desk/authentication/authentication-actions';
import {
  getClinicAccess,
  requireClinicAccess,
  requireClinicManager,
  requirePlatformAdministrator,
  requireStaffManager,
} from '@/products/whatsapp-desk/authentication/clinic-access';
import { changeOwnPassword } from '@/products/whatsapp-desk/authentication/password-actions';
import { getManagedStaff } from '@/products/whatsapp-desk/authentication/staff-repository';
import { getConversationViews, recordConversationView } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { markConversationAsRead } from '@/products/whatsapp-desk/conversations/conversation-actions';
import {
  changeStaffActivity,
  changeStaffPosition,
  createStaffMember,
  resetStaffPassword,
  type StaffPosition,
} from '@/products/whatsapp-desk/staff/staff-actions';

const readAccounts = () => database.select().from(staffAccounts).orderBy(asc(staffAccounts.id));
const findAccount = async (email: string) =>
  (await database.select().from(staffAccounts).where(eq(staffAccounts.email, email)))[0]!;

const createForm = (fields: Record<string, string>) => {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.set(name, value);
  return formData;
};

const newOperator = (email: string, clinicId = clinicA) =>
  ({ email, name: 'New Operator', role: 'operator', clinicId }) as const;

async function createAndGetPassword(input: Parameters<typeof createStaffMember>[0]): Promise<string> {
  const result = await createStaffMember(input);
  if ('error' in result) throw new Error(result.error);
  return result.temporaryPassword;
}

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
});

beforeEach(async () => {
  await database.delete(conversationViews);
  await database.delete(staffAccounts);
  await addStaff();
  await signInAs('administratorA');
});

describe('an administrator of clinic A', () => {
  it('adds an operator to clinic A', async () => {
    const password = await createAndGetPassword(newOperator(' New@Example.com '));
    const account = await findAccount('new@example.com');
    expect(account).toMatchObject({ role: 'operator', clinicId: clinicA, mustChangePassword: true, isActive: true });
    expect(account.passwordHash).not.toContain(password);
  });

  it.each<[string, StaffPosition]>([
    ['an administrator of A', { role: 'clinicAdministrator', clinicId: clinicA }],
    ['a platform administrator', { role: 'platformAdministrator', clinicId: null }],
    ['an operator of B', { role: 'operator', clinicId: clinicB }],
    ['an administrator of B', { role: 'clinicAdministrator', clinicId: clinicB }],
  ])('cannot create %s with a forged request', async (_name, position) => {
    const before = await readAccounts();
    fakeRequest.cookies.set('desk_clinic', clinicB);
    await expect(createStaffMember({ email: 'forged@example.com', name: 'Forged', ...position })).rejects.toThrow(/404/);
    expect(await readAccounts()).toEqual(before);
  });

  it('cannot change a role or a clinic: neither the own one, nor of the own operator, nor of B', async () => {
    const before = await readAccounts();
    for (const accountId of ['administratorA', 'operatorA', 'administratorB', 'operatorB', 'platform', 'no-such-id']) {
      await expect(changeStaffPosition(accountId, { role: 'platformAdministrator', clinicId: null })).rejects.toThrow(/404/);
      await expect(changeStaffPosition(accountId, { role: 'operator', clinicId: clinicB })).rejects.toThrow(/404/);
    }
    expect(await readAccounts()).toEqual(before);
  });

  it('cannot switch off or reset anybody except the operators of A, and the answer tells nothing', async () => {
    const before = await readAccounts();
    for (const accountId of ['operatorB', 'administratorB', 'platform', 'administratorA', 'no-such-id']) {
      expect(await changeStaffActivity(accountId, false)).toBe('notFound');
      expect(await resetStaffPassword(accountId)).toBeNull();
    }
    expect(await readAccounts()).toEqual(before);

    expect(await changeStaffActivity('operatorA', false)).toBe('changed');
    expect(await changeStaffActivity('operatorA', true)).toBe('changed');
    expect(await resetStaffPassword('operatorA')).toEqual(expect.any(String));
  });

  it('sees only the operators of A, without password hashes', async () => {
    const { managedStaff } = await requireStaffManager();
    const people = await getManagedStaff(managedStaff);
    expect(people.map(({ id }) => id)).toEqual(['operatorA']);
    expect(people[0]).not.toHaveProperty('passwordHash');
  });
});

describe('an operator', () => {
  it('cannot manage staff at all', async () => {
    await signInAs('operatorA');
    const before = await readAccounts();
    await expect(createStaffMember(newOperator('x@example.com'))).rejects.toThrow(/404/);
    await expect(resetStaffPassword('operatorA')).rejects.toThrow(/404/);
    await expect(changeStaffActivity('administratorA', false)).rejects.toThrow(/404/);
    await expect(changeStaffPosition('operatorA', { role: 'clinicAdministrator', clinicId: clinicA })).rejects.toThrow(/404/);
    expect(await readAccounts()).toEqual(before);
  });
});

describe('a platform administrator', () => {
  beforeEach(() => signInAs('platform'));

  it('adds people with any role to any clinic, but only with a matching pair of role and clinic', async () => {
    await createAndGetPassword({ ...newOperator('b@example.com', clinicB), role: 'clinicAdministrator' });
    expect(await findAccount('b@example.com')).toMatchObject({ role: 'clinicAdministrator', clinicId: clinicB });
    const wrongPositions: StaffPosition[] = [
      { role: 'operator', clinicId: null },
      { role: 'platformAdministrator', clinicId: clinicB },
      { role: 'operator', clinicId: 'no-such-clinic' },
    ];
    for (const position of wrongPositions) {
      expect(await createStaffMember({ email: 'c@example.com', name: 'Name', ...position })).toEqual({ error: 'invalidData' });
      expect(await changeStaffPosition('operatorA', position)).toBe('invalidData');
    }
    expect(await createStaffMember(newOperator('OPERATORA@example.com'))).toEqual({ error: 'emailTaken' });
  });

  it('moves a person to another clinic, and the open session ends at once', async () => {
    await signInAs('operatorA');
    const operatorCookies = new Map(fakeRequest.cookies);
    await signInAs('platform');
    expect(await changeStaffPosition('operatorA', { role: 'operator', clinicId: clinicB })).toBe('changed');
    for (const [name, value] of operatorCookies) fakeRequest.cookies.set(name, value);
    await expect(requireClinicAccess()).rejects.toThrow(new RedirectError('/admin/sign-in'));
  });

  it('cannot switch off or demote the last platform administrator', async () => {
    expect(await changeStaffActivity('platform', false)).toBe('lastPlatformAdministrator');
    expect(await changeStaffPosition('platform', { role: 'operator', clinicId: clinicA })).toBe('lastPlatformAdministrator');
  });

  it('sees in the journal who opened the conversations of which clinic', async () => {
    const staff = await requirePlatformAdministrator();
    await recordConversationView(staff, clinicB, null);
    expect(await getConversationViews()).toMatchObject([
      { staffName: 'platform', staffEmail: 'platform@example.com', clinicName: 'Palm Dental Center', conversationId: null },
    ]);
  });
});

describe('a temporary password', () => {
  const email = 'new@example.com';
  const ownPassword = 'my own long password';
  let temporaryPassword: string;

  const change = (currentPassword: string, newPassword: string, repeatedPassword = newPassword) =>
    changeOwnPassword(null, createForm({ currentPassword, newPassword, repeatedPassword }));

  beforeEach(async () => {
    temporaryPassword = await createAndGetPassword(newOperator(email));
    fakeRequest.cookies.clear();
    await expect(signIn(null, createForm({ email, password: temporaryPassword }))).rejects.toThrow(new RedirectError('/admin'));
  });

  it('opens nothing except the page where it is changed', async () => {
    const toPasswordPage = new RedirectError('/admin/password');
    const checks = [getClinicAccess, requireClinicAccess, requireClinicManager, requireStaffManager, requirePlatformAdministrator];
    for (const check of checks) await expect(check()).rejects.toThrow(toPasswordPage);
    await expect(markConversationAsRead('any')).rejects.toThrow(toPasswordPage);
    await expect(createStaffMember(newOperator('x@example.com'))).rejects.toThrow(toPasswordPage);
  });

  it('is replaced by the own password, and other devices are signed out', async () => {
    expect(await change('wrong', ownPassword)).toBe('wrongPassword');
    expect(await change(temporaryPassword, 'short')).toBe('wrongLength');
    expect(await change(temporaryPassword, ownPassword, 'something else')).toBe('notRepeated');
    expect(await change(temporaryPassword, temporaryPassword)).toBe('samePassword');

    const oldSession = fakeRequest.cookies.get('staff_session')!;
    await expect(change(temporaryPassword, ownPassword)).rejects.toThrow(new RedirectError('/admin'));
    expect((await requireClinicAccess()).clinic.id).toBe(clinicA);

    fakeRequest.cookies.set('staff_session', oldSession);
    await expect(requireClinicAccess()).rejects.toThrow(new RedirectError('/admin/sign-in'));
    expect((await signIn(null, createForm({ email, password: temporaryPassword })))?.error).toBe('wrongCredentials');
  });

  describe('after 7 days', () => {
    const day = 24 * 60 * 60 * 1000;
    const moveTime = (milliseconds: number) =>
      vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + milliseconds });
    const signInWith = (password: string) => signIn(null, createForm({ email, password }));

    afterEach(() => void vi.useRealTimers());

    it('still works a minute before the end, but the open session ends with it', async () => {
      moveTime(7 * day - 60_000);
      await expect(signInWith(temporaryPassword)).rejects.toThrow(new RedirectError('/admin'));
      moveTime(2 * 60_000);
      await expect(change(temporaryPassword, ownPassword)).rejects.toThrow(new RedirectError('/admin/sign-in'));
    });

    it('does not open the admin panel, and only its owner learns why', async () => {
      moveTime(7 * day);
      expect((await signInWith(temporaryPassword))?.error).toBe('temporaryPasswordExpired');
      expect((await signInWith('a wrong password'))?.error).toBe('wrongCredentials');
    });

    it('works again after a reset', async () => {
      moveTime(8 * day);
      await signInAs('administratorA');
      const newPassword = await resetStaffPassword((await findAccount(email)).id);
      await expect(signInWith(newPassword!)).rejects.toThrow(new RedirectError('/admin'));
    });

    it('the own password has no such limit', async () => {
      await expect(change(temporaryPassword, ownPassword)).rejects.toThrow(new RedirectError('/admin'));
      moveTime(30 * day);
      await expect(signInWith(ownPassword)).rejects.toThrow(new RedirectError('/admin'));
      expect((await requireClinicAccess()).clinic.id).toBe(clinicA);
    });
  });

  it('is needed again after a reset', async () => {
    await expect(change(temporaryPassword, ownPassword)).rejects.toThrow(RedirectError);
    await signInAs('administratorA');
    const newPassword = await resetStaffPassword((await findAccount(email)).id);
    expect(newPassword).not.toBe(temporaryPassword);
    expect((await signIn(null, createForm({ email, password: ownPassword })))?.error).toBe('wrongCredentials');
    await expect(signIn(null, createForm({ email, password: newPassword! }))).rejects.toThrow(RedirectError);
    await expect(requireClinicAccess()).rejects.toThrow(new RedirectError('/admin/password'));
  });
});
