import { database } from '@/core/database/client';
import { staffAccounts } from '@/core/database/schema';
import { hashPassword } from '@/products/whatsapp-desk/authentication/password-hash';
import { createPlatformAdministrator } from '@/products/whatsapp-desk/authentication/staff-repository';

/** Runs before the browser tests, only with their own database. */
if (!process.env.DATABASE_URL?.endsWith('browser-tests.db')) throw new Error('This is not the test database');

const password = 'browser-tests-password';

await createPlatformAdministrator({ email: 'admin@example.com', name: 'Test Admin', password });
await database.insert(staffAccounts).values({
  id: crypto.randomUUID(),
  email: 'cedar@example.com',
  name: 'Cedar Operator',
  passwordHash: await hashPassword(password),
  role: 'operator',
  clinicId: 'cedar-dental-studio',
  createdAt: new Date(),
});
