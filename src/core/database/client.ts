import 'server-only';
import { createClient } from '@libsql/client';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { environment } from '@/config/environment';
import * as schema from './schema';

type Database = LibSQLDatabase<typeof schema>;

// Next.js reloads modules in development, the global variable keeps a single connection
const globalStorage = globalThis as typeof globalThis & { israelMedsDatabase?: Database };

function connectToDatabase(): Database {
  const client = createClient({
    url: environment.DATABASE_URL,
    authToken: environment.DATABASE_AUTH_TOKEN,
  });
  return drizzle(client, { schema });
}

export const database = (globalStorage.israelMedsDatabase ??= connectToDatabase());
