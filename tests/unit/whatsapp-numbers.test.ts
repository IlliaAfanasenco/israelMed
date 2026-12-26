import { createHmac } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { NextRequest } from 'next/server';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeRequest } from './fake-request';
import { POST } from '@/app/api/whatsapp/webhook/route';
import { createAppointment } from '@/core/appointments/appointment-repository';
import { database } from '@/core/database/client';
import {
  appointments,
  autoReplyRules,
  conversations,
  staffAccounts,
  unroutedMessages,
  whatsappNumbers,
} from '@/core/database/schema';
import { answerAppointmentRequest } from '@/products/whatsapp-desk/appointments/appointment-actions';
import { createSession } from '@/products/whatsapp-desk/authentication/session-repository';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import {
  moveMessagesToClinic,
  removeClinicNumber,
  saveClinicNumber,
} from '@/products/whatsapp-desk/connection/number-actions';
import { sendOperatorReply } from '@/products/whatsapp-desk/conversations/conversation-actions';
import { getConversations, getMessages } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { deleteExpiredUnroutedMessages } from '@/products/whatsapp-desk/webhook/unrouted-messages';

const clinicA = { id: 'cedar-dental-studio', number: '100000000001', tokenVariable: 'WHATSAPP_ACCESS_TOKEN' };
const clinicB = { id: 'palm-dental-center', number: '200000000002', tokenVariable: 'WHATSAPP_ACCESS_TOKEN_PALM' };
const unknownNumber = '300000000003';
/** The same patient writes to both clinics. */
const patient = '972500000001';

/** Sends a signed request to the real webhook, as Meta does. */
async function sendWebhook(phoneNumberId: string, value: object): Promise<number> {
  const metadata = { phone_number_id: phoneNumberId };
  const body = JSON.stringify({ entry: [{ changes: [{ field: 'messages', value: { metadata, ...value } }] }] });
  const signature = createHmac('sha256', 'unit-tests-app-secret').update(body).digest('hex');
  const headers = { 'x-hub-signature-256': `sha256=${signature}` };
  return (await POST(new NextRequest('http://localhost/api/whatsapp/webhook', { method: 'POST', body, headers }))).status;
}

const receive = (phoneNumberId: string, id: string, text: string, sentAt = new Date()) =>
  sendWebhook(phoneNumberId, {
    contacts: [{ wa_id: patient, profile: { name: 'Dana' } }],
    messages: [{ id, type: 'text', from: patient, timestamp: String(Math.floor(sentAt.getTime() / 1000)), text: { body: text } }],
  });

async function readChat(clinicId: string) {
  const [conversation, ...others] = await getConversations(clinicId);
  expect(others).toEqual([]);
  return { conversation: conversation!, messages: conversation ? await getMessages(conversation) : [] };
}

const link = ({ id, number, tokenVariable }: typeof clinicA, phoneNumberId = number) =>
  saveClinicNumber({ clinicId: id, phoneNumberId, displayPhone: '+972 3 000 0000', accessTokenVariable: tokenVariable });

async function signInAs(accountId: string) {
  fakeRequest.cookies.clear();
  fakeRequest.cookies.set('staff_session', await createSession(accountId));
}

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await database.insert(autoReplyRules).values(defaultAutoReplyRules);
  const createAccount = (id: string, role: 'platformAdministrator' | 'operator', clinicId: string | null) => ({
    id, role, clinicId, email: `${id}@example.com`, name: id, passwordHash: 'not used here', createdAt: new Date(),
  });
  await database
    .insert(staffAccounts)
    .values([
      createAccount('platform', 'platformAdministrator', null),
      createAccount(clinicA.id, 'operator', clinicA.id),
      createAccount(clinicB.id, 'operator', clinicB.id),
    ]);
});

beforeEach(async () => {
  for (const table of [conversations, appointments, whatsappNumbers, unroutedMessages]) await database.delete(table);
  await signInAs('platform');
  expect(await link(clinicA)).toBe('saved');
  expect(await link(clinicB)).toBe('saved');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each([
  ['A', clinicA, clinicB],
  ['B', clinicB, clinicA],
])('a message to the number of clinic %s, simulated', (_name, clinic, otherClinic) => {
  it('goes to this clinic, and every reply leaves from its number', async () => {
    await receive(otherClinic.number, 'wamid.other', 'Hello');
    const otherChat = await readChat(otherClinic.id);

    expect(await receive(clinic.number, 'wamid.1', 'How much is a crown?')).toBe(200);
    await signInAs(clinic.id);
    const { conversation } = await readChat(clinic.id);
    expect(await sendOperatorReply(conversation.id, 'About 1000')).toBeNull();
    const appointment = await createAppointment({
      clinicId: clinic.id,
      patientSessionId: 'patient',
      patientName: 'Dana',
      patientPhone: patient,
      patientLocale: 'en',
      treatmentId: 'cleaning',
      visitDate: '2026-12-30',
      visitTime: '10:00',
      hasWhatsappConsent: true,
    });
    expect(await answerAppointmentRequest(appointment!.id, 'confirmed')).toBe('notified');

    const { messages } = await readChat(clinic.id);
    expect(messages.filter(({ author }) => author === 'patient').map(({ text }) => text)).toEqual(['How much is a crown?']);
    expect(messages.filter(({ author }) => author === 'operator')).toHaveLength(1);
    expect(messages.filter(({ author }) => author === 'assistant').length).toBeGreaterThanOrEqual(2);
    expect(new Set(messages.map(({ phoneNumberId }) => phoneNumberId))).toEqual(new Set([clinic.number]));
    expect(messages.filter(({ author }) => author !== 'patient').every((message) => message.deliveryStatus === 'simulated')).toBe(true);
    // The conversation of the same patient with the other clinic has not changed
    expect(await readChat(otherClinic.id)).toEqual(otherChat);
  });
});

describe('with tokens (Meta is replaced by a fake)', () => {
  it('each clinic uses its own number and its own token', async () => {
    vi.stubEnv(clinicA.tokenVariable, 'token-a');
    vi.stubEnv(clinicB.tokenVariable, 'token-b');
    const requests: string[] = [];
    vi.stubGlobal('fetch', async (url: string, options: { headers: Record<string, string> }) => {
      requests.push(`${url.split('/').at(-2)} ${options.headers.Authorization}`);
      return Response.json({ messages: [{ id: `wamid.sent.${crypto.randomUUID()}` }] });
    });

    await receive(clinicA.number, 'wamid.1', 'Hello');
    expect(new Set(requests.splice(0))).toEqual(new Set([`${clinicA.number} Bearer token-a`]));
    await receive(clinicB.number, 'wamid.2', 'Hello');
    expect(new Set(requests)).toEqual(new Set([`${clinicB.number} Bearer token-b`]));

    // A delivery update for number B cannot change a message sent from number A
    const readStatus = async () => (await readChat(clinicA.id)).messages.find(({ author }) => author === 'assistant');
    const sentMessage = await readStatus();
    const statuses = [{ id: sentMessage!.whatsappMessageId, status: 'delivered' }];
    await sendWebhook(clinicB.number, { statuses });
    expect((await readStatus())!.deliveryStatus).toBe('sent');
    await sendWebhook(clinicA.number, { statuses });
    expect((await readStatus())!.deliveryStatus).toBe('delivered');
  });
});

describe('the number of a clinic', () => {
  it('cannot belong to two clinics, and only a token variable can be named', async () => {
    expect(await link(clinicB, clinicA.number)).toBe('numberTaken');
    for (const tokenVariable of ['WHATSAPP_APP_SECRET', 'DATABASE_AUTH_TOKEN', 'WHATSAPP_ACCESS_TOKEN_', 'EAAG-real-token']) {
      expect(await link({ ...clinicA, tokenVariable })).toBe('invalidData');
    }
  });

  it('closes the 24-hour window after a change, until the patient writes again', async () => {
    await receive(clinicA.number, 'wamid.1', 'Hello');
    await receive(clinicB.number, 'wamid.2', 'Hello');
    const { conversation } = await readChat(clinicA.id);
    const newNumber = '400000000004';

    await link({ ...clinicA, tokenVariable: 'WHATSAPP_ACCESS_TOKEN_NEW' });
    expect((await readChat(clinicA.id)).conversation.lastPatientMessageAt).not.toBeNull();
    expect(await link(clinicA, newNumber)).toBe('saved');
    expect((await readChat(clinicB.id)).conversation.lastPatientMessageAt).not.toBeNull();

    await signInAs(clinicA.id);
    expect(await sendOperatorReply(conversation.id, 'Hi')).toBe('windowClosed');
    await receive(newNumber, 'wamid.3', 'Hello again');
    expect(await sendOperatorReply(conversation.id, 'Hi')).toBeNull();
    expect((await readChat(clinicA.id)).messages.at(-1)!.phoneNumberId).toBe(newNumber);
  });

  it('can be changed only by a platform administrator', async () => {
    await signInAs(clinicA.id);
    await expect(link(clinicA, '500000000005')).rejects.toThrow(/404/);
    await expect(removeClinicNumber(clinicB.id)).rejects.toThrow(/404/);
    await expect(moveMessagesToClinic(unknownNumber)).rejects.toThrow(/404/);
    expect((await database.select().from(whatsappNumbers)).map((row) => row.phoneNumberId).sort()).toEqual([
      clinicA.number,
      clinicB.number,
    ]);
  });
});

describe('a message to an unknown number', () => {
  it('waits in the journal once, and no clinic sees it', async () => {
    expect(await receive(unknownNumber, 'wamid.9', 'Is anybody there?')).toBe(200);
    expect(await receive(unknownNumber, 'wamid.9', 'Is anybody there?')).toBe(200);
    expect(await database.select().from(unroutedMessages)).toMatchObject([
      { phoneNumberId: unknownNumber, patientPhone: patient, senderName: 'Dana', text: 'Is anybody there?' },
    ]);
    expect(await database.$count(conversations)).toBe(0);
  });

  it('can be moved to the clinic after the number is linked, without old auto-replies and without duplicates', async () => {
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
    await receive(unknownNumber, 'wamid.9', 'First', twoDaysAgo);
    await receive(unknownNumber, 'wamid.10', 'Second');
    expect(await moveMessagesToClinic(unknownNumber)).toBe(false);

    await link(clinicA, unknownNumber);
    await receive(unknownNumber, 'wamid.10', 'Second');
    expect(await moveMessagesToClinic(unknownNumber)).toBe(true);
    expect(await moveMessagesToClinic(unknownNumber)).toBe(true);

    const { conversation, messages } = await readChat(clinicA.id);
    expect(messages.filter(({ author }) => author === 'patient').map(({ text }) => text).sort()).toEqual(['First', 'Second']);
    // The older message must not close the reply window opened by the newer one
    expect(conversation.lastPatientMessageAt!.getTime()).toBeGreaterThan(twoDaysAgo.getTime() + 1000);
    expect(await database.$count(unroutedMessages)).toBe(0);
    expect(await getConversations(clinicB.id)).toEqual([]);
  });

  it('calls an operator instead of answering an old message', async () => {
    await receive(unknownNumber, 'wamid.9', 'Hello');
    await link(clinicA, unknownNumber);
    await moveMessagesToClinic(unknownNumber);
    const { conversation, messages } = await readChat(clinicA.id);
    expect(conversation).toMatchObject({ status: 'waitingForOperator', unreadCount: 1 });
    expect(messages).toHaveLength(1);
  });

  it('is deleted after 30 days', async () => {
    await receive(unknownNumber, 'wamid.9', 'Old');
    await receive(unknownNumber, 'wamid.10', 'New');
    const longAgo = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000);
    await database.update(unroutedMessages).set({ createdAt: longAgo }).where(eq(unroutedMessages.text, 'Old'));
    expect(await deleteExpiredUnroutedMessages()).toBe(1);
    expect(await database.select().from(unroutedMessages)).toMatchObject([{ text: 'New' }]);
  });
});
