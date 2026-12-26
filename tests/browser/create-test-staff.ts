import { createPlatformAdministrator } from '@/products/whatsapp-desk/authentication/staff-repository';

/** Runs before the browser tests, only with their own database. */
if (!process.env.DATABASE_URL?.endsWith('browser-tests.db')) throw new Error('This is not the test database');

await createPlatformAdministrator({ email: 'admin@example.com', name: 'Test Admin', password: 'browser-tests-password' });
