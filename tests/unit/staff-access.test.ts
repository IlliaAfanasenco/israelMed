import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { fakeRequest, RedirectError } from './fake-request';
import { environment } from '@/config/environment';
import { database } from '@/core/database/client';
import { signInAttempts, staffAccounts, staffSessions } from '@/core/database/schema';
import { signIn, signOut } from '@/products/whatsapp-desk/authentication/authentication-actions';
import { hashPassword, isPasswordCorrect } from '@/products/whatsapp-desk/authentication/password-hash';
import { forgetSignInAttempts } from '@/products/whatsapp-desk/authentication/sign-in-attempts';
import {
  changeAccountAccess,
  createPlatformAdministrator,
  type AccountChanges,
} from '@/products/whatsapp-desk/authentication/staff-repository';
import { requireStaff } from '@/products/whatsapp-desk/authentication/staff-session';

const password = 'correct horse battery';
const email = 'admin@example.com';

function submit(typedEmail: string, typedPassword: string) {
  const formData = new FormData();
  formData.set('email', typedEmail);
  formData.set('password', typedPassword);
  return signIn(null, formData);
}

const findAccount = async (accountEmail: string) =>
  (await database.select().from(staffAccounts).where(eq(staffAccounts.email, accountEmail)))[0]!;

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await createPlatformAdministrator({ email: ' Admin@Example.com ', name: 'Admin', password });
});

beforeEach(async () => {
  fakeRequest.cookies.clear();
  fakeRequest.ipAddress = '203.0.113.1';
  await database.delete(signInAttempts);
});

describe('passwords', () => {
  it('are stored only as salted hashes', async () => {
    const { passwordHash } = await findAccount(email);
    expect(passwordHash).toMatch(/^scrypt\$/);
    expect(passwordHash).not.toContain(password);
    expect(await hashPassword(password)).not.toBe(passwordHash);
    expect(await isPasswordCorrect(password, passwordHash)).toBe(true);
    expect(await isPasswordCorrect(`${password} `, passwordHash)).toBe(false);
  });

  it('cannot be short, and an email cannot be used twice', async () => {
    await expect(createPlatformAdministrator({ email: 'b@example.com', name: 'Short', password: 'short' })).rejects.toThrow();
    expect(await createPlatformAdministrator({ email: 'ADMIN@example.com', name: 'Again', password })).toBe(false);
  });
});

describe('sign-in', () => {
  beforeEach(() => void (environment.TRUST_PROXY = true));
  afterEach(() => void (environment.TRUST_PROXY = false));

  it('opens a session, whose key is not in the database, and closes it', async () => {
    await expect(submit('ADMIN@example.com', password)).rejects.toThrow(new RedirectError('/admin'));
    expect(await requireStaff()).toMatchObject({ email, role: 'platformAdministrator', clinicId: null });
    expect(await requireStaff()).not.toHaveProperty('passwordHash');

    const key = fakeRequest.cookies.get('staff_session')!;
    const sessions = await database.select().from(staffSessions);
    expect(sessions).toHaveLength(1);
    expect(sessions[0]!.keyHash).not.toBe(key);

    await expect(signOut()).rejects.toThrow(new RedirectError('/admin/sign-in'));
    fakeRequest.cookies.set('staff_session', key);
    await expect(requireStaff()).rejects.toThrow(new RedirectError('/admin/sign-in'));
  });

  it('gives the same answer for a wrong password, an unknown email and a switched-off account', async () => {
    await createPlatformAdministrator({ email: 'off@example.com', name: 'Off', password });
    await changeAccountAccess((await findAccount('off@example.com')).id, { isActive: false });

    expect((await submit(email, 'wrong password'))?.error).toBe('wrongCredentials');
    expect((await submit('nobody@example.com', 'wrong password'))?.error).toBe('wrongCredentials');
    expect((await submit('off@example.com', password))?.error).toBe('wrongCredentials');
  });

  it('is closed for one email after 10 failures, but not for other people', async () => {
    const answers = await Promise.all(Array.from({ length: 12 }, () => submit('nobody@example.com', 'wrong')));
    expect(answers.filter((answer) => answer?.error === 'tooManyAttempts').length).toBeGreaterThanOrEqual(2);
    fakeRequest.ipAddress = '203.0.113.2';
    for (let index = 0; index < 10; index += 1) await submit('nobody@example.com', 'wrong');
    expect((await submit('nobody@example.com', 'wrong'))?.error).toBe('tooManyAttempts');
    await expect(submit(email, password)).rejects.toThrow(RedirectError);
  }, 20_000);

  it('is closed for one IP address after 30 failures with different emails, but not for other addresses', async () => {
    await Promise.all(Array.from({ length: 30 }, (_, index) => submit(`guess${index}@example.com`, 'wrong')));
    expect((await submit(email, password))?.error).toBe('tooManyAttempts');
    fakeRequest.ipAddress = '203.0.113.3';
    await expect(submit(email, password)).rejects.toThrow(RedirectError);
  }, 20_000);
});

describe('a block for one email', () => {
  const blockEmail = async () => {
    await Promise.all(Array.from({ length: 10 }, () => submit(email, 'wrong')));
    expect((await submit(email, password))?.error).toBe('tooManyAttempts');
  };

  it('does not close the sessions that are already open', async () => {
    await expect(submit(email, password)).rejects.toThrow(RedirectError);
    await blockEmail();
    expect(await requireStaff()).toMatchObject({ email });
  }, 20_000);

  it('is removed by the unlock command, for one email or for everybody', async () => {
    await blockEmail();
    await forgetSignInAttempts('other@example.com');
    expect((await submit(email, password))?.error).toBe('tooManyAttempts');
    await forgetSignInAttempts(email);
    await expect(submit(email, password)).rejects.toThrow(RedirectError);

    await blockEmail();
    await forgetSignInAttempts();
    await expect(submit(email, password)).rejects.toThrow(RedirectError);
  }, 20_000);

  it('ignores the address in the headers without a trusted proxy', async () => {
    await Promise.all(Array.from({ length: 31 }, (_, index) => submit(`guess${index}@example.com`, 'wrong')));
    expect(await database.$count(signInAttempts)).toBe(31);
    await expect(submit(email, password)).rejects.toThrow(RedirectError);
  }, 20_000);
});

describe('changing an account', () => {
  it.each<[string, () => Promise<AccountChanges>]>([
    ['switching it off', async () => ({ isActive: false })],
    ['another role and clinic', async () => ({ role: 'operator', clinicId: 'palm-dental-center' })],
    ['another password', async () => ({ passwordHash: await hashPassword('another long password') })],
  ])('ends all its sessions: %s', async (_change, getChanges) => {
    const changedEmail = `${crypto.randomUUID()}@example.com`;
    await createPlatformAdministrator({ email: changedEmail, name: 'Changed', password });
    await expect(submit(changedEmail, password)).rejects.toThrow(RedirectError);
    expect(await requireStaff()).toMatchObject({ email: changedEmail });

    expect(await changeAccountAccess((await findAccount(changedEmail)).id, await getChanges())).toBe('changed');
    await expect(requireStaff()).rejects.toThrow(new RedirectError('/admin/sign-in'));
  });

  it('never leaves the platform without an administrator', async () => {
    await database
      .update(staffAccounts)
      .set({ isActive: false })
      .where(eq(staffAccounts.role, 'platformAdministrator'));
    await database.update(staffAccounts).set({ isActive: true }).where(eq(staffAccounts.email, email));
    const { id } = await findAccount(email);

    expect(await changeAccountAccess(id, { isActive: false })).toBe('lastPlatformAdministrator');
    expect(await changeAccountAccess(id, { role: 'operator', clinicId: 'palm-dental-center' })).toBe('lastPlatformAdministrator');
    expect(await findAccount(email)).toMatchObject({ isActive: true, role: 'platformAdministrator' });
  });

  it('protects the last administrator from two changes at the same moment', async () => {
    await createPlatformAdministrator({ email: 'second@example.com', name: 'Second', password });
    const ids = [(await findAccount(email)).id, (await findAccount('second@example.com')).id];
    const results = await Promise.allSettled(ids.map((id) => changeAccountAccess(id, { isActive: false })));
    expect(results.filter((result) => result.status === 'fulfilled' && result.value === 'changed').length).toBeLessThanOrEqual(1);
    const active = await database.$count(staffAccounts, eq(staffAccounts.isActive, true));
    expect(active).toBeGreaterThanOrEqual(1);
  });
});
