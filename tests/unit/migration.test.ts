import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { beforeAll, describe, expect, it } from 'vitest';

const folder = mkdtempSync(`${tmpdir()}/israelmeds-migration-`);
const client = createClient({ url: `file:${folder}/old.db` });
const database = drizzle(client);

/** A copy of the migrations folder that knows only the first migrations. */
function createOldMigrations(count: number): string {
  const oldFolder = `${folder}/migrations`;
  cpSync('./drizzle', oldFolder, { recursive: true });
  const journalPath = `${oldFolder}/meta/_journal.json`;
  const journal = JSON.parse(readFileSync(journalPath, 'utf8')) as { entries: unknown[] };
  writeFileSync(journalPath, JSON.stringify({ ...journal, entries: journal.entries.slice(0, count) }));
  return oldFolder;
}

const readRows = async (query: string) => (await client.execute(query)).rows.map((row) => ({ ...row }));

const addAppointment = (id: string, clinicId: string, phone: string, time: string, status: string, createdAt: number) =>
  client.execute({
    sql: `insert into appointments values (?, ?, 'session', 'Dana', ?, 'he', 'cleaning', '2026-12-30', ?, 1, ?, ?)`,
    args: [id, clinicId, phone, time, status, createdAt],
  });

const oldTables = {
  appointments: 'select id, clinic_id, patient_phone, visit_time, status, created_at from appointments order by id',
  conversations: 'select id, patient_phone, whatsapp_user_id, patient_name, status from whatsapp_conversations order by id',
  messages: 'select id, conversation_id, whatsapp_message_id, author, text, delivery_status, created_at from whatsapp_messages order by id',
  rules: 'select id, title, keywords, reply_texts, priority from whatsapp_auto_reply_rules order by id',
};
const readOldTables = () => Promise.all(Object.values(oldTables).map(readRows));

let rowsBefore: Awaited<ReturnType<typeof readOldTables>>;

beforeAll(async () => {
  await migrate(database, { migrationsFolder: createOldMigrations(1) });
  await addAppointment('a1', 'cedar-dental-studio', '972500000001', '10:00', 'cancelled', 1);
  await addAppointment('a2', 'olive-family-dental', '972500000001', '10:00', 'confirmed', 2);
  await addAppointment('a3', 'olive-family-dental', '972500000002', '11:00', 'new', 3);
  await client.batch([
    `insert into whatsapp_conversations values ('c1', '972500000001', null, 'Dana', 'he', 'automatic', 0, 'x', 1, 1, 1)`,
    `insert into whatsapp_conversations values ('c2', null, 'IL.2', 'Lev', 'ru', 'closed', 3, 'y', 1, null, 1)`,
    `insert into whatsapp_messages values ('m1', 'c1', 'wamid.1', 'patient', 'hello', 'received', null, 1)`,
    `insert into whatsapp_messages values ('m2', 'c1', null, 'assistant', 'hi', 'simulated', null, 2)`,
    `insert into whatsapp_messages values ('m3', 'c2', 'wamid.3', 'patient', 'bye', 'received', null, 3)`,
    `insert into whatsapp_auto_reply_rules values ('urgent', 'Urgent', 'keywords', '["pain"]', '{}', 1, 1, 10)`,
  ]);
  rowsBefore = await readOldTables();
  await migrate(database, { migrationsFolder: './drizzle' });
});

describe('the migration to clinics in the database', () => {
  it('keeps every appointment, conversation, message and auto-reply', async () => {
    expect(await readOldTables()).toEqual(rowsBefore);
    expect(await readRows('pragma foreign_key_check')).toEqual([]);
  });

  it('gives each conversation the clinic of the latest request, or the demo clinic', async () => {
    expect(await readRows('select id, clinic_id from whatsapp_conversations order by id')).toEqual([
      { id: 'c1', clinic_id: 'olive-family-dental' },
      { id: 'c2', clinic_id: 'palm-dental-center' },
    ]);
  });

  it('leaves the old auto-replies shared', async () => {
    expect(await readRows('select clinic_id, base_rule_id from whatsapp_auto_reply_rules')).toEqual([
      { clinic_id: null, base_rule_id: null },
    ]);
  });

  it('still refuses to book one time twice, but frees the time of a cancelled visit', async () => {
    await expect(addAppointment('a4', 'olive-family-dental', '972500000009', '10:00', 'new', 4)).rejects.toThrow(/UNIQUE/);
    await expect(addAppointment('a5', 'cedar-dental-studio', '972500000009', '10:00', 'new', 5)).resolves.toBeDefined();
  });

  it('accepts only existing clinics and only one replacement of a shared rule per clinic', async () => {
    await expect(addAppointment('a6', 'unknown', '972500000009', '12:00', 'new', 6)).rejects.toThrow(/FOREIGN KEY/);

    const addReplacement = (id: string, clinicId: string | null) =>
      client.execute({
        sql: `insert into whatsapp_auto_reply_rules values (?, ?, 'urgent', 'Urgent', 'keywords', '[]', '{}', 1, 1, 10)`,
        args: [id, clinicId],
      });
    await addReplacement('r1', 'olive-family-dental');
    await addReplacement('r2', 'cedar-dental-studio');
    await expect(addReplacement('r3', 'olive-family-dental')).rejects.toThrow(/UNIQUE/);
    await expect(addReplacement('r4', null)).rejects.toThrow(/CHECK/);
  });

  it('accepts only WhatsApp token variables as the token name', async () => {
    const addNumber = (clinicId: string, variable: string) =>
      client.execute({
        sql: `insert into whatsapp_numbers values (?, ?, ?, '+972', ?, 1)`,
        args: [clinicId, clinicId, clinicId, variable],
      });
    await addNumber('olive-family-dental', 'WHATSAPP_ACCESS_TOKEN');
    await addNumber('cedar-dental-studio', 'WHATSAPP_ACCESS_TOKEN_CEDAR');
    for (const variable of ['WHATSAPP_APP_SECRET', 'WHATSAPP_ACCESS_TOKEN_', 'DATABASE_AUTH_TOKEN']) {
      await expect(addNumber('palm-dental-center', variable)).rejects.toThrow(/CHECK/);
    }
  });
});
