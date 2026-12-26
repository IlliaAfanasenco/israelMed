import { migrate } from 'drizzle-orm/libsql/migrator';
import { beforeAll, describe, expect, it } from 'vitest';

const { createWeeklyHours } = await import('@/core/clinics/opening-hours');
const { database } = await import('@/core/database/client');
const { autoReplyRules } = await import('@/core/database/schema');
const { defaultAutoReplyRules } = await import('@/products/whatsapp-desk/auto-replies/default-auto-reply-rules');
const { handleIncomingMessage } = await import('@/products/whatsapp-desk/conversations/handle-incoming-message');
const { parseWebhookPayload } = await import('@/products/whatsapp-desk/webhook/webhook-payload');
const repository = await import('@/products/whatsapp-desk/conversations/conversation-repository');
const { createAppointment } = await import('@/core/appointments/appointment-repository');

function createPayload(message: object, contact: object) {
  const value = {
    metadata: { phone_number_id: '1' },
    contacts: [contact],
    messages: [{ timestamp: '1798000000', type: 'text', ...message }],
  };
  return { object: 'whatsapp_business_account', entry: [{ id: '1', changes: [{ field: 'messages', value }] }] };
}

const clinicId = 'palm-dental-center';

async function receive(payload: unknown, receivingClinicId = clinicId) {
  for (const message of parseWebhookPayload(payload).incomingMessages) {
    await handleIncomingMessage(receivingClinicId, message);
  }
}

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await database.insert(autoReplyRules).values(defaultAutoReplyRules);
});

describe('incoming WhatsApp messages', () => {
  it('are stored once and answered once, even if WhatsApp repeats the webhook', async () => {
    const payload = createPayload(
      { id: 'wamid.1', from: '972500000010', from_user_id: 'IL.10', text: { body: 'How much is a crown?' } },
      { wa_id: '972500000010', user_id: 'IL.10', profile: { name: 'Dana' } },
    );
    await receive(payload);
    await receive(payload);

    const [conversation] = await repository.getConversations(clinicId);
    expect(conversation).toMatchObject({ patientName: 'Dana', language: 'en', status: 'waitingForOperator', unreadCount: 1 });
    const messages = await repository.getMessages(conversation!);
    expect(messages.filter((message) => message.author === 'patient')).toHaveLength(1);
    expect(messages.some((message) => message.deliveryStatus === 'simulated')).toBe(true);
  });

  it('join the same conversation when the phone number is hidden, and get no auto-reply after the hand-over', async () => {
    const [before] = await repository.getConversations(clinicId);
    const messageCount = (await repository.getMessages(before!)).length;
    await receive(
      createPayload({ id: 'wamid.2', from_user_id: 'IL.10', text: { body: 'Haifa' } }, { user_id: 'IL.10' }),
    );
    expect(await repository.getConversations(clinicId)).toHaveLength(1);
    expect(await repository.getMessages(before!)).toHaveLength(messageCount + 1);
  });

  it('merge two conversations of one person when both identifiers become known', async () => {
    const onlyPhone = { clinicId, phoneNumber: '972500000011', whatsappUserId: null, name: 'Lev', language: 'ru' } as const;
    const onlyUserId = { clinicId, phoneNumber: null, whatsappUserId: 'IL.11', name: 'Lev', language: 'ru' } as const;
    await repository.findOrCreateConversation(onlyPhone);
    await repository.findOrCreateConversation(onlyUserId);
    await receive(
      createPayload(
        { id: 'wamid.3', from: '972500000011', from_user_id: 'IL.11', text: { body: 'Привет' } },
        { wa_id: '972500000011', user_id: 'IL.11' },
      ),
    );
    const matching = (await repository.getConversations(clinicId)).filter(({ patientName }) => patientName === 'Lev');
    expect(matching).toHaveLength(1);
    expect(matching[0]).toMatchObject({ patientPhone: '972500000011', whatsappUserId: 'IL.11' });
  });

  it('of one patient to two clinics stay in two separate conversations', async () => {
    const contact = { wa_id: '972500000013', user_id: 'IL.13' };
    const message = { from: '972500000013', from_user_id: 'IL.13', text: { body: 'Hello' } };
    await receive(createPayload({ ...message, id: 'wamid.5' }, contact), 'cedar-dental-studio');
    await receive(createPayload({ ...message, id: 'wamid.6' }, contact), 'olive-family-dental');
    await receive(createPayload({ ...message, id: 'wamid.7' }, contact), 'olive-family-dental');

    for (const [receivingClinicId, messageCount] of [['cedar-dental-studio', 1], ['olive-family-dental', 2]] as const) {
      const [conversation, ...others] = await repository.getConversations(receivingClinicId);
      const messages = await repository.getMessages(conversation!);
      expect(others).toEqual([]);
      expect(messages.filter(({ author }) => author === 'patient')).toHaveLength(messageCount);
    }
  });

  it('carry the identifier of the clinic number', () => {
    const payload = createPayload({ id: 'wamid.4', from: '972500000012' }, {});
    expect(parseWebhookPayload(payload).incomingMessages[0]?.phoneNumberId).toBe('1');
  });
});

describe('links in replies', () => {
  const weeklyHours = createWeeklyHours({ sundayToThursday: { opensAt: '08:00', closesAt: '20:00' } });

  it('lead to the page in the language of the patient', async () => {
    const { fillReplyPlaceholders } = await import('@/products/whatsapp-desk/auto-replies/fill-reply-placeholders');
    expect(fillReplyPlaceholders('{searchLink} {visitsLink}', 'en', weeklyHours)).toBe('http://localhost:3000/ http://localhost:3000/visits');
    expect(fillReplyPlaceholders('{searchLink} {visitsLink}', 'he', weeklyHours)).toBe('http://localhost:3000/he http://localhost:3000/he/visits');
  });
});

describe('appointments', () => {
  it('cannot take one time slot twice', async () => {
    const request = {
      clinicId: 'palm-dental-center',
      patientSessionId: 'test',
      patientName: 'Dana',
      patientPhone: '972500000010',
      patientLocale: 'en',
      treatmentId: 'fillings',
      visitDate: '2026-12-21',
      visitTime: '12:00',
      hasWhatsappConsent: false,
    } as const;
    expect(await createAppointment(request)).toMatchObject({ status: 'new' });
    expect(await createAppointment(request)).toBeNull();
  });
});
