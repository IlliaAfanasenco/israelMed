import 'server-only';
import { desc, eq, lte } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { unroutedMessages } from '@/core/database/schema';
import { handleIncomingMessage } from '../conversations/handle-incoming-message';
import { findClinicIdByNumber } from '../messaging/number-repository';
import type { IncomingMessage } from './webhook-payload';

const STORAGE_LENGTH_IN_DAYS = 30;
const LIST_LIMIT = 200;

/** Keeps a message to a number without a clinic. A repeated webhook changes nothing. */
export async function saveUnroutedMessage(message: IncomingMessage): Promise<void> {
  await database
    .insert(unroutedMessages)
    .values({
      id: crypto.randomUUID(),
      phoneNumberId: message.phoneNumberId ?? 'unknown',
      whatsappMessageId: message.whatsappMessageId,
      patientPhone: message.phoneNumber,
      whatsappUserId: message.whatsappUserId,
      senderName: message.senderName,
      text: message.text,
      sentAt: message.sentAt,
      createdAt: new Date(),
    })
    .onConflictDoNothing({ target: unroutedMessages.whatsappMessageId });
}

export async function getUnroutedMessages() {
  return database.select().from(unroutedMessages).orderBy(desc(unroutedMessages.sentAt)).limit(LIST_LIMIT);
}

/** Runs with every webhook, when the journal is opened, and in `npm run database:clean`. */
export async function deleteExpiredUnroutedMessages(): Promise<number> {
  const lastDay = new Date(Date.now() - STORAGE_LENGTH_IN_DAYS * 24 * 60 * 60 * 1000);
  const deletedMessages = await database
    .delete(unroutedMessages)
    .where(lte(unroutedMessages.createdAt, lastDay))
    .returning({ id: unroutedMessages.id });
  return deletedMessages.length;
}

/**
 * Moves the messages of a number to the conversations of the clinic that owns it now.
 * They may be old, so an operator answers them, not the automatic assistant.
 * Returns false when the number still belongs to no clinic.
 */
export async function transferUnroutedMessages(phoneNumberId: string): Promise<boolean> {
  const clinicId = await findClinicIdByNumber(phoneNumberId);
  if (!clinicId) return false;

  const messages = await database
    .select()
    .from(unroutedMessages)
    .where(eq(unroutedMessages.phoneNumberId, phoneNumberId))
    .orderBy(unroutedMessages.sentAt);
  for (const { id, patientPhone, ...message } of messages) {
    await handleIncomingMessage(clinicId, { ...message, phoneNumber: patientPhone }, { answersAutomatically: false });
    await database.delete(unroutedMessages).where(eq(unroutedMessages.id, id));
  }
  return true;
}
