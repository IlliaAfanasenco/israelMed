import 'server-only';
import { and, asc, desc, eq, inArray, ne, or, sql } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { conversations, messages } from '@/core/database/schema';
import type { Locale } from '@/i18n/routing';
import type { SendResult } from '../messaging/whatsapp-messenger';
import type { DeliveryUpdate } from '../webhook/webhook-payload';
import type { Conversation, ConversationStatus, DeliveryStatus, Message } from './conversation.types';

const LIST_LIMIT = 100;
const THREAD_LIMIT = 300;

interface PatientIdentity {
  clinicId: string;
  phoneNumber: string | null;
  whatsappUserId: string | null;
  name: string | null;
  language: Locale | null;
}

export async function getConversations(status?: ConversationStatus): Promise<Conversation[]> {
  return database
    .select()
    .from(conversations)
    .where(status ? eq(conversations.status, status) : ne(conversations.status, 'closed'))
    .orderBy(desc(conversations.lastMessageAt))
    .limit(LIST_LIMIT);
}

export async function findConversation(conversationId: string): Promise<Conversation | undefined> {
  return database.query.conversations.findFirst({ where: eq(conversations.id, conversationId) });
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  const latestMessages = await database
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt), desc(sql`rowid`))
    .limit(THREAD_LIMIT);
  return latestMessages.reverse();
}

/**
 * Looks a patient up by both identifiers, because WhatsApp may stop sending the phone number later.
 * Only inside one clinic: conversations of different clinics are never merged.
 */
async function findConversationByPatient(identity: PatientIdentity): Promise<Conversation | undefined> {
  const [conversation, duplicate] = await database
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.clinicId, identity.clinicId),
        or(
          identity.whatsappUserId ? eq(conversations.whatsappUserId, identity.whatsappUserId) : undefined,
          identity.phoneNumber ? eq(conversations.patientPhone, identity.phoneNumber) : undefined,
        ),
      ),
    )
    .orderBy(asc(conversations.createdAt))
    .limit(2);

  // One conversation knew only the phone number, the other only the user ID: it is the same person
  if (conversation && duplicate) await mergeConversations(conversation.id, duplicate.id);
  return conversation;
}

async function mergeConversations(targetId: string, duplicateId: string): Promise<void> {
  await database.transaction(async (transaction) => {
    await transaction
      .update(messages)
      .set({ conversationId: targetId })
      .where(eq(messages.conversationId, duplicateId));
    await transaction.delete(conversations).where(eq(conversations.id, duplicateId));
  });
}

export async function findOrCreateConversation(
  identity: PatientIdentity,
): Promise<{ conversation: Conversation; isNew: boolean }> {
  if (!identity.phoneNumber && !identity.whatsappUserId) throw new Error('A patient needs at least one identifier');

  const existingConversation = await findConversationByPatient(identity);
  if (existingConversation) return { conversation: existingConversation, isNew: false };

  const now = new Date();
  const [createdConversation] = await database
    .insert(conversations)
    .values({
      id: crypto.randomUUID(),
      clinicId: identity.clinicId,
      patientPhone: identity.phoneNumber,
      whatsappUserId: identity.whatsappUserId,
      patientName: identity.name ?? '',
      language: identity.language ?? 'he',
      status: 'automatic',
      lastMessageAt: now,
      createdAt: now,
    })
    .onConflictDoNothing()
    .returning();
  if (createdConversation) return { conversation: createdConversation, isNew: true };

  // Two webhooks arrived at the same moment, and the other one has just created the conversation
  const conversation = await findConversationByPatient(identity);
  if (!conversation) throw new Error('The conversation could not be created');
  return { conversation, isNew: false };
}

/** Returns false when this WhatsApp message is already stored: WhatsApp repeats undelivered webhooks. */
export async function savePatientMessage(message: {
  conversationId: string;
  whatsappMessageId: string;
  text: string;
  sentAt: Date;
}): Promise<boolean> {
  const insertedMessages = await database
    .insert(messages)
    .values({
      id: crypto.randomUUID(),
      conversationId: message.conversationId,
      whatsappMessageId: message.whatsappMessageId,
      author: 'patient',
      text: message.text,
      deliveryStatus: 'received',
      createdAt: message.sentAt,
    })
    .onConflictDoNothing()
    .returning({ id: messages.id });
  return insertedMessages.length > 0;
}

export async function saveOutgoingMessage(message: {
  conversationId: string;
  author: 'assistant' | 'operator';
  text: string;
  sendResult: SendResult;
}): Promise<void> {
  const now = new Date();
  const { sendResult } = message;

  await database.insert(messages).values({
    id: crypto.randomUUID(),
    conversationId: message.conversationId,
    whatsappMessageId: sendResult.status === 'sent' ? sendResult.whatsappMessageId : null,
    author: message.author,
    text: message.text,
    deliveryStatus: sendResult.status,
    failureReason: sendResult.status === 'failed' ? sendResult.reason : null,
    createdAt: now,
  });
  await updateConversation(message.conversationId, { lastMessageText: message.text, lastMessageAt: now });
}

export async function updateConversation(
  conversationId: string,
  changes: Partial<Omit<Conversation, 'id' | 'createdAt'>>,
): Promise<void> {
  await database.update(conversations).set(changes).where(eq(conversations.id, conversationId));
}

export async function increaseUnreadCount(conversationId: string): Promise<void> {
  await database
    .update(conversations)
    .set({ unreadCount: sql`${conversations.unreadCount} + 1` })
    .where(eq(conversations.id, conversationId));
}

export async function countConversationsByStatus(status: ConversationStatus): Promise<number> {
  return database.$count(conversations, eq(conversations.status, status));
}

/** Updates can arrive out of order, so a "delivered" must not overwrite a "read". */
const previousStatuses: Record<DeliveryUpdate['status'], DeliveryStatus[]> = {
  sent: [],
  delivered: ['sent'],
  read: ['sent', 'delivered'],
  failed: ['sent', 'delivered'],
};

export async function applyDeliveryUpdate(update: DeliveryUpdate): Promise<void> {
  const allowedStatuses = previousStatuses[update.status];
  if (allowedStatuses.length === 0) return;

  await database
    .update(messages)
    .set({ deliveryStatus: update.status, failureReason: update.failureReason })
    .where(
      and(
        eq(messages.whatsappMessageId, update.whatsappMessageId),
        inArray(messages.deliveryStatus, allowedStatuses),
      ),
    );
}
