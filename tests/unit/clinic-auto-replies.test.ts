import { asc, eq, isNotNull } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeRequest } from './fake-request';
import { addStaff, clinicA, clinicB, signInAs } from './staff-fixtures';
import { createWeeklyHours } from '@/core/clinics/opening-hours';
import { database } from '@/core/database/client';
import { autoReplyRules, clinics, conversations } from '@/core/database/schema';
import {
  removeClinicAutoReply,
  restoreSharedAutoReply,
  saveClinicAutoReply,
  saveSharedAutoReply,
} from '@/products/whatsapp-desk/auto-replies/auto-reply-actions';
import { getClinicAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/auto-reply-repository';
import { defaultAutoReplyRules } from '@/products/whatsapp-desk/auto-replies/default-auto-reply-rules';
import { getConversations, getMessages } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { handleIncomingMessage } from '@/products/whatsapp-desk/conversations/handle-incoming-message';

const createFields = (text: string) => ({
  title: 'Prices',
  keywords: ['price'],
  replyTexts: { en: text, ru: text, he: text },
  callsOperator: false,
  isEnabled: true,
});

const findRule = async (clinicId: string, title: string) =>
  (await getClinicAutoReplyRules(clinicId)).find((rule) => rule.title === title);
const readAllRules = () => database.select().from(autoReplyRules).orderBy(asc(autoReplyRules.id));

/** What a patient of the clinic receives. */
async function ask(clinicId: string, text: string): Promise<string[]> {
  await database.delete(conversations);
  await handleIncomingMessage(clinicId, {
    whatsappMessageId: crypto.randomUUID(),
    phoneNumberId: null,
    phoneNumber: '972500000001',
    whatsappUserId: null,
    senderName: 'Dana',
    text,
    sentAt: new Date(),
  });
  const [conversation] = await getConversations(clinicId);
  return (await getMessages(conversation!)).filter(({ author }) => author === 'assistant').map((message) => message.text);
}

beforeAll(async () => {
  await migrate(database, { migrationsFolder: './drizzle' });
  await database.insert(autoReplyRules).values(defaultAutoReplyRules);
  await addStaff();
});

beforeEach(async () => {
  await database.delete(autoReplyRules).where(isNotNull(autoReplyRules.clinicId));
  await signInAs('administratorA');
});

describe('a clinic that changes a shared auto-reply', () => {
  it('answers with its own text, while other clinics keep the shared one', async () => {
    const sharedAnswer = await ask(clinicB, 'What is the price?');
    expect(await saveClinicAutoReply(clinicA, 'price', createFields('Our price is 100'))).toBe(true);
    expect(await ask(clinicA, 'What is the price?')).toEqual(['Our price is 100']);
    expect((await ask(clinicB, 'What is the price?'))[0]).toBe(sharedAnswer[0]);
  });

  it('has one replacement, however many times it saves', async () => {
    await saveClinicAutoReply(clinicA, 'price', createFields('First'));
    await saveClinicAutoReply(clinicA, 'price', createFields('Second'));
    const replacement = await findRule(clinicA, 'Prices');
    await saveClinicAutoReply(clinicA, replacement!.id, createFields('Third'));
    const ownRules = (await readAllRules()).filter(({ clinicId }) => clinicId !== null);
    expect(ownRules).toMatchObject([{ clinicId: clinicA, baseRuleId: 'price', replyTexts: { en: 'Third' } }]);
  });

  it('can switch a shared rule off for itself', async () => {
    await saveClinicAutoReply(clinicA, 'price', { ...createFields('x'), isEnabled: false });
    expect((await ask(clinicA, 'What is the price?'))[0]).toMatch(/automatic assistant/);
    expect((await ask(clinicB, 'What is the price?'))[0]).toMatch(/price depends/);
  });

  it('gets the current shared text back with "Restore the shared one"', async () => {
    await saveClinicAutoReply(clinicA, 'price', createFields('Our price is 100'));
    await restoreSharedAutoReply(clinicA, (await findRule(clinicA, 'Prices'))!.id);
    expect(await getClinicAutoReplyRules(clinicA)).toEqual(await getClinicAutoReplyRules(clinicB));
  });

  it('can add and delete its own rule', async () => {
    await saveClinicAutoReply(clinicA, null, { ...createFields('Free parking'), title: 'Parking', keywords: ['parking'] });
    expect(await ask(clinicA, 'Is there parking?')).toEqual(['Free parking']);
    expect(await findRule(clinicB, 'Parking')).toBeUndefined();
    await removeClinicAutoReply(clinicA, (await findRule(clinicA, 'Parking'))!.id);
    expect(await findRule(clinicA, 'Parking')).toBeUndefined();
  });
});

describe('the opening hours in the auto-reply', () => {
  it('are the hours of this clinic, in the language of the patient', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-19T10:00:00Z'), toFake: ['Date'] });
    const weeklyHours = createWeeklyHours({ sundayToThursday: { opensAt: '10:30', closesAt: '16:30' } });
    await database.update(clinics).set({ weeklyHours }).where(eq(clinics.id, clinicA));
    expect((await ask(clinicA, 'operator'))[1]).toContain('Sunday–Thursday 10:30–16:30');
    expect((await ask(clinicA, 'Позовите оператора'))[1]).toContain('воскресенье–четверг 10:30–16:30');
    expect((await ask(clinicA, 'נציג'))[1]).toContain('יום ראשון–יום חמישי 10:30–16:30');
    expect((await ask(clinicB, 'operator')).join()).not.toContain('10:30');
    vi.useRealTimers();
  });
});

describe('clinic A against clinic B: auto-replies', () => {
  let foreignRuleId: string;

  beforeEach(async () => {
    await signInAs('administratorB');
    await saveClinicAutoReply(clinicB, 'price', createFields('Price of B'));
    foreignRuleId = (await findRule(clinicB, 'Prices'))!.id;
    await signInAs('administratorA');
  });

  it('A does not see the rules of B', async () => {
    expect((await getClinicAutoReplyRules(clinicA)).some(({ id }) => id === foreignRuleId)).toBe(false);
  });

  it('A cannot change, delete or restore a rule of B, with its own or with a forged clinic id', async () => {
    const before = await readAllRules();
    // The same answer as for a rule that does not exist
    expect(await saveClinicAutoReply(clinicA, foreignRuleId, createFields('Hacked'))).toBe(false);
    expect(await saveClinicAutoReply(clinicA, 'no-such-rule', createFields('Hacked'))).toBe(false);
    await removeClinicAutoReply(clinicA, foreignRuleId);
    await restoreSharedAutoReply(clinicA, foreignRuleId);

    fakeRequest.cookies.set('desk_clinic', clinicB);
    await expect(saveClinicAutoReply(clinicB, foreignRuleId, createFields('Hacked'))).rejects.toThrow(/404/);
    await expect(saveClinicAutoReply(clinicB, null, createFields('Hacked'))).rejects.toThrow(/404/);
    await expect(removeClinicAutoReply(clinicB, foreignRuleId)).rejects.toThrow(/404/);
    await expect(restoreSharedAutoReply(clinicB, foreignRuleId)).rejects.toThrow(/404/);
    expect(await readAllRules()).toEqual(before);
  });

  it('A cannot change the shared rules through its own page', async () => {
    const readShared = async () => (await readAllRules()).filter(({ clinicId }) => clinicId === null);
    const before = await readShared();
    await saveClinicAutoReply(clinicA, 'price', createFields('Only for A'));
    await removeClinicAutoReply(clinicA, 'operator');
    await restoreSharedAutoReply(clinicA, 'operator');
    await expect(saveSharedAutoReply('price', createFields('Hacked'))).rejects.toThrow(/404/);
    expect(await readShared()).toEqual(before);
  });

  it('an operator cannot change even the rules of the own clinic', async () => {
    await signInAs('operatorA');
    await expect(saveClinicAutoReply(clinicA, 'price', createFields('Hacked'))).rejects.toThrow(/404/);
  });

  it('a platform administrator with an old tab cannot save the rules of B into A', async () => {
    await signInAs('platform', clinicA);
    await expect(saveClinicAutoReply(clinicB, foreignRuleId, createFields('Old tab'))).rejects.toThrow(/404/);
    expect(await saveClinicAutoReply(clinicA, 'price', createFields('Chosen clinic'))).toBe(true);
  });
});
