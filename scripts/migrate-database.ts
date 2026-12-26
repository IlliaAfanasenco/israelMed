import './load-environment';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { database } from '@/core/database/client';

await migrate(database, { migrationsFolder: './drizzle' });
console.log('The database is up to date.');
