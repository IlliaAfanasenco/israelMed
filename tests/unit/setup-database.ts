import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';

/** Every test file gets its own database file, never the real one. The file appears on the first query. */
process.env.DATABASE_URL = `file:${mkdtempSync(`${tmpdir()}/israelmeds-`)}/test.db`;
process.env.WHATSAPP_ACCESS_TOKEN = '';
process.env.WHATSAPP_APP_SECRET = 'unit-tests-app-secret';
