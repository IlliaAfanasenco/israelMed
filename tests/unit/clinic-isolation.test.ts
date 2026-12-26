import { asc, eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { fakeRequest, RedirectError } from './fake-request';
import {
  changeAppointmentStatus,
  countAppointmentsByStatus,
  createAppointment,
  getAppointmentsByStatus,
} from '@/core/appointments/appointment-repository';
import { database } from '@/core/database/client';
import {
  appointments,
  autoReplyRules,
  conversations,
  conversationViews,
  messages,
  staffAccounts,
} from '@/core/database/schema';
import { answerAppointmentRequest } from '@/products/whatsapp-desk/appointments/appointment-actions';
import { requireClinicAccess, requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { createSession } from '@/products/whatsapp-desk/authentication/session-repository';
import { changeAccountAccess } from '@/products/whatsapp-desk/authentication/staff-repository';
import type { StaffRole } from '@/products/whatsapp-desk/authentication/staff.types';
import { removeSharedAutoReply, saveSharedAutoReply } from '@/products/whatsapp-desk/auto-replies/auto-reply-actions';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import { chooseClinic } from '@/products/whatsapp-desk/clinics/clinic-actions';
import {
  changeConversationStatus,
  markConversationAsRead,
  sendOperatorReply,
  sendTestMessage,
} from '@/products/whatsapp-desk/conversations/conversation-actions';
import {
  countConversationsByStatus,
  findConversation,
  getConversations,
  getMessages,
  updateConversation,
} from '@/products/whatsapp-desk/conversations/conversation-repository';
import { recordConversationView } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { handleIncomingMessage } from '@/products/whatsapp-desk/conversations/handle-incoming-message';

const clinicA = 'cedar-dental-studio';
const clinicB = 'palm-dental-center';
/** The same patient writes to both clinics. */
const patientPhone = '972500000001';
const unknownId = '00000000-0000-4000-8000-000000000000';

const accountId = (role: StaffRole, clinicId: string | null) => `${role}-${clinicId}`;

async function signInAs(role: StaffRole, clinicId: string | null) {
  fakeRequest.cookies.clear();
  fakeRequest.cookies.set('staff_session', await createSession(accountId(role, clinicId)));
}

async function addClinicData(clinicId: string, visitTime: string) {
  const appointment = await createAppointment({
    clinicId,
    patientSessionId: 'patient',
    patientName: `Patient of ${clinicId}`,
    patientPhone,
    patientLocale: 'en',
    treatmentId: 'cleaning',
    visitDate: '2026-12-30',
    visitTime,
    hasWhatsappConsent: true,
  });
  await handleIncomingMessage(clinicId, {
    whatsappMessageId: `wamid.${clinicId}`,
    phoneNumberId: null,
    phoneNumber: patientPhone,
    whatsappUserId: null,
    senderName: `Patient of ${clinicId}`,
    text: `Secret of ${clinicId}`,
    sentAt: new Date(),
  });
  const [conversation] = await database.select().from(conversations).where(eq(conversations.clinicId, clinicId));
  return { appointmentId: appointment!.id, conversationId: conversation!.id };
}

/** Everything that belongs to a clinic, to prove that nothing has changed. */
async function readClinicData(clinicId: string) {
  return {
    appointments: await database.select().from(appointments).where(eq(appointments.clinicId, clinicId)),
    conversations: await database.select().from(conversations).where(eq(conversations.clinicId, clinicId)),
    messages: (
      await database
        .select()
        .from(messages)
        .innerJoin(conversations, eq(conversations.id, messages.conversationId))
        .where(eq(conversations.clinicId, clinicId))
        .orderBy(asc(messages.id))
    ).map((row) => row.whatsapp_messages),
  };
}

let own: Awaited<ReturnType<typeof addClinicData>>;
let foreign: Awaited<ReturnType<typeof addClinicData>>;

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await database.insert(autoReplyRules).values(defaultAutoReplyRules);
  const people: [StaffRole, string | null][] = [
    ['platformAdministrator', null],
    ['clinicAdministrator', clinicA],
    ['operator', clinicA],
    ['operator', clinicB],
  ];
  await database.insert(staffAccounts).values(
    people.map(([role, clinicId]) => ({
      id: accountId(role, clinicId),
      email: `${accountId(role, clinicId)}@example.com`.toLowerCase(),
      name: role,
      passwordHash: 'not used here',
      role,
      clinicId,
      createdAt: new Date(),
    })),
  );
});

beforeEach(async () => {
  await database.delete(conversations);
  await database.delete(appointments);
  await database.delete(conversationViews);
  own = await addClinicData(clinicA, '10:00');
  foreign = await addClinicData(clinicB, '11:00');
});

describe.each<StaffRole>(['operator', 'clinicAdministrator'])('%s of clinic A', (role) => {
  beforeEach(() => signInAs(role, clinicA));

  it('gets clinic A even with a changed clinic cookie', async () => {
    fakeRequest.cookies.set('desk_clinic', clinicB);
    expect((await requireClinicAccess()).clinic.id).toBe(clinicA);
  });

  it('works with the data of clinic A', async () => {
    expect(await answerAppointmentRequest(own.appointmentId, 'confirmed')).toBe('notified');
    expect(await sendOperatorReply(own.conversationId, 'Hello')).toBeNull();
    await markConversationAsRead(own.conversationId);
    await changeConversationStatus(own.conversationId, 'closed');
    const data = await readClinicData(clinicA);
    expect(data.appointments).toMatchObject([{ status: 'confirmed' }]);
    expect(data.conversations).toMatchObject([{ status: 'closed', unreadCount: 0 }]);
  });

  it('cannot confirm or decline a request of clinic B by its id', async () => {
    const before = await readClinicData(clinicB);
    expect(await answerAppointmentRequest(foreign.appointmentId, 'confirmed')).toBe('alreadyChanged');
    expect(await answerAppointmentRequest(foreign.appointmentId, 'declined')).toBe('alreadyChanged');
    expect(await readClinicData(clinicB)).toEqual(before);
  });

  it('cannot reply in a conversation of clinic B', async () => {
    const before = await readClinicData(clinicB);
    expect(await sendOperatorReply(foreign.conversationId, 'Hello')).toBe('invalidText');
    expect(await readClinicData(clinicB)).toEqual(before);
  });

  it('cannot close, take over or mark as read a conversation of clinic B', async () => {
    const before = await readClinicData(clinicB);
    for (const status of ['closed', 'withOperator', 'automatic'] as const) {
      await changeConversationStatus(foreign.conversationId, status);
    }
    await markConversationAsRead(foreign.conversationId);
    expect(await readClinicData(clinicB)).toEqual(before);
  });

  it('gets the same answer for an id of clinic B and for an id that does not exist', async () => {
    expect(await answerAppointmentRequest(foreign.appointmentId, 'confirmed')).toBe(
      await answerAppointmentRequest(unknownId, 'confirmed'),
    );
    expect(await sendOperatorReply(foreign.conversationId, 'Hello')).toBe(await sendOperatorReply(unknownId, 'Hello'));
    expect(await changeConversationStatus(foreign.conversationId, 'closed')).toBe(
      await changeConversationStatus(unknownId, 'closed'),
    );
  });

  it('adds a test message only to clinic A, even for a patient of clinic B', async () => {
    const before = await readClinicData(clinicB);
    expect(await sendTestMessage({ phone: '050-000-0001', name: 'Test', text: 'Hello' })).toBeNull();
    expect(await readClinicData(clinicB)).toEqual(before);
    expect((await readClinicData(clinicA)).messages.some(({ text }) => text === 'Hello')).toBe(true);
  });

  it('cannot choose clinic B', async () => {
    const formData = new FormData();
    formData.set('clinicId', clinicB);
    await expect(chooseClinic(formData)).rejects.toThrow(/404/);
    expect(fakeRequest.cookies.has('desk_clinic')).toBe(false);
  });

  it('cannot change the auto-replies shared by all clinics', async () => {
    const before = await database.select().from(autoReplyRules);
    const fields = {
      title: 'Changed',
      keywords: ['x'],
      replyTexts: { en: 'x', ru: 'x', he: 'x' },
      callsOperator: false,
      isEnabled: true,
    };
    await expect(saveSharedAutoReply('price', fields)).rejects.toThrow(/404/);
    await expect(saveSharedAutoReply(null, fields)).rejects.toThrow(/404/);
    await expect(removeSharedAutoReply('price')).rejects.toThrow(/404/);
    await expect(requirePlatformAdministrator()).rejects.toThrow(/404/);
    expect(await database.select().from(autoReplyRules)).toEqual(before);
  });
});

describe('queries for clinic A', () => {
  it('list and count only the data of clinic A', async () => {
    expect((await getAppointmentsByStatus(clinicA)).map(({ id }) => id)).toEqual([own.appointmentId]);
    expect((await getConversations(clinicA)).map(({ id }) => id)).toEqual([own.conversationId]);
    expect(await countAppointmentsByStatus(clinicA, 'new')).toBe(1);

    await updateConversation({ id: foreign.conversationId, clinicId: clinicB }, { status: 'waitingForOperator' });
    await updateConversation({ id: own.conversationId, clinicId: clinicA }, { status: 'automatic' });
    expect(await countConversationsByStatus(clinicA, 'waitingForOperator')).toBe(0);
    expect(await getConversations(clinicA, 'waitingForOperator')).toEqual([]);
  });

  it('do not find a conversation, a message or a request of clinic B by id', async () => {
    const reference = { id: foreign.conversationId, clinicId: clinicA };
    expect(await findConversation(reference)).toBeUndefined();
    expect(await getMessages(reference)).toEqual([]);
    expect(
      await changeAppointmentStatus({
        appointmentId: foreign.appointmentId,
        allowedFrom: ['new'],
        newStatus: 'declined',
        owner: { clinicId: clinicA },
      }),
    ).toBeNull();
  });
});

describe('a person moved from clinic A to clinic B', () => {
  it('has to sign in again and then sees only clinic B', async () => {
    const id = accountId('operator', clinicA);
    await signInAs('operator', clinicA);
    await changeAccountAccess(id, { clinicId: clinicB });
    await expect(requireClinicAccess()).rejects.toThrow(new RedirectError('/admin/sign-in'));

    await signInAs('operator', clinicA);
    expect((await requireClinicAccess()).clinic.id).toBe(clinicB);
    expect(await answerAppointmentRequest(own.appointmentId, 'confirmed')).toBe('alreadyChanged');
    await changeAccountAccess(id, { clinicId: clinicA });
  });
});

describe('somebody without a session', () => {
  it('cannot call any action', async () => {
    fakeRequest.cookies.clear();
    fakeRequest.cookies.set('desk_clinic', clinicB);
    const before = await readClinicData(clinicB);
    const calls = [
      () => answerAppointmentRequest(foreign.appointmentId, 'confirmed'),
      () => sendOperatorReply(foreign.conversationId, 'Hello'),
      () => changeConversationStatus(foreign.conversationId, 'closed'),
      () => markConversationAsRead(foreign.conversationId),
      () => sendTestMessage({ phone: '050-000-0001', name: '', text: 'Hello' }),
      () => chooseClinic(new FormData()),
      () => removeSharedAutoReply('price'),
    ];
    for (const call of calls) await expect(call()).rejects.toThrow(new RedirectError('/admin/sign-in'));
    expect(await readClinicData(clinicB)).toEqual(before);
  });
});

describe('a platform administrator', () => {
  const choose = (clinicId: string) => {
    const formData = new FormData();
    formData.set('clinicId', clinicId);
    return chooseClinic(formData);
  };

  beforeEach(() => signInAs('platformAdministrator', null));

  it('has to choose an existing clinic first', async () => {
    await expect(requireClinicAccess()).rejects.toThrow(new RedirectError('/admin/clinics'));
    await expect(choose('no-such-clinic')).rejects.toThrow(/404/);
    fakeRequest.cookies.set('desk_clinic', 'no-such-clinic');
    await expect(answerAppointmentRequest(own.appointmentId, 'confirmed')).rejects.toThrow(RedirectError);
  });

  it('works only with the chosen clinic', async () => {
    await expect(choose(clinicA)).rejects.toThrow(new RedirectError('/admin'));
    const before = await readClinicData(clinicB);
    expect(await answerAppointmentRequest(foreign.appointmentId, 'confirmed')).toBe('alreadyChanged');
    expect(await sendOperatorReply(foreign.conversationId, 'Hello')).toBe('invalidText');
    expect(await readClinicData(clinicB)).toEqual(before);

    await expect(choose(clinicB)).rejects.toThrow(new RedirectError('/admin'));
    expect(await answerAppointmentRequest(foreign.appointmentId, 'confirmed')).toBe('notified');
  });

  it('leaves a record in the journal after looking at conversations, but not every five seconds', async () => {
    fakeRequest.cookies.set('desk_clinic', clinicB);
    const { staff } = await requireClinicAccess();
    for (let refresh = 0; refresh < 3; refresh += 1) {
      await recordConversationView(staff, clinicB, null);
      await recordConversationView(staff, clinicB, foreign.conversationId);
    }
    await recordConversationView(staff, clinicA, null);

    const views = await database.select().from(conversationViews).orderBy(asc(conversationViews.createdAt));
    expect(views).toHaveLength(3);
    expect(views).toContainEqual(
      expect.objectContaining({
        accountId: staff.id,
        clinicId: clinicB,
        conversationId: foreign.conversationId,
        createdAt: expect.any(Date) as Date,
      }),
    );
  });

  it('is the only one whose visits are recorded', async () => {
    await signInAs('operator', clinicA);
    const { staff } = await requireClinicAccess();
    await recordConversationView(staff, clinicA, own.conversationId);
    expect(await database.$count(conversationViews)).toBe(0);
  });
});
