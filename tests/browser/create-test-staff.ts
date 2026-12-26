import { database } from '@/core/database/client';
import { staffAccounts } from '@/core/database/schema';
import { hashPassword } from '@/products/whatsapp-desk/authentication/password-hash';
import { createPlatformAdministrator } from '@/products/whatsapp-desk/authentication/staff-repository';

/** Runs before the browser tests, only with their own database. */
if (!process.env.DATABASE_URL?.endsWith('browser-tests.db')) throw new Error('This is not the test database');

const password = 'browser-tests-password';

await createPlatformAdministrator({ email: 'admin@example.com', name: 'Test Admin', password });
const passwordHash = await hashPassword(password);
const cedarAccount = { passwordHash, clinicId: 'cedar-dental-studio', createdAt: new Date() };
await database.insert(staffAccounts).values([
  { ...cedarAccount, id: crypto.randomUUID(), email: 'cedar@example.com', name: 'Cedar Operator', role: 'operator' },
  {
    ...cedarAccount,
    id: crypto.randomUUID(),
    email: 'cedar-admin@example.com',
    name: 'Cedar Administrator',
    role: 'clinicAdministrator',
  },
]);
