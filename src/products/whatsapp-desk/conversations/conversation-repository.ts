import 'server-only';
import { and, asc, desc, eq, getTableColumns, inArray, ne, or, sql } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { conversations, messages } from '@/core/database/schema';
import type { Locale } from '@/i18n/routing';
import type { SendResult } from '../messaging/whatsapp-messenger';
import type { DeliveryUpdate } from '../webhook/webhook-payload';
import type { Conversation, ConversationStatus, DeliveryStatus, Message } from './conversation.types';

const LIST_LIMIT = 100;
const THREAD_LIMIT = 300;

/** Says which conversation to change. The clinic is a part of every query, so a foreign id finds nothing. */
type ConversationReference = Pick<Conversation, 'id' | 'clinicId'>;

const isConversation = ({ id, clinicId }: ConversationReference) =>
  and(eq(conversations.id, id), eq(conversations.clinicId, clinicId));

interface PatientIdentity {
  clinicId: string;
  phoneNumber: string | null;
  whatsappUserId: string | null;
  name: string | null;
  language: Locale | null;
}

export async function getConversations(clinicId: string, status?: ConversationStatus): Promise<Conversation[]> {
  return database
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.clinicId, clinicId),
        status ? eq(conversations.status, status) : ne(conversations.status, 'closed'),
      ),
    )
    .orderBy(desc(conversations.lastMessageAt))
    .limit(LIST_LIMIT);
}

export async function findConversation(reference: ConversationReference): Promise<Conversation | undefined> {
  return database.query.conversations.findFirst({ where: isConversation(reference) });
}

export async function getMessages(reference: ConversationReference): Promise<Message[]> {
  const latestMessages = await database
    .select(getTableColumns(messages))
    .from(messages)
    .innerJoin(conversations, eq(conversations.id, messages.conversationId))
    .where(isConversation(reference))
    .orderBy(desc(messages.createdAt), desc(sql`${messages}.rowid`))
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
  if (conversation && duplicate) await mergeConversations(conversation, duplicate);
  return conversation;
}

async function mergeConversations(target: Conversation, duplicate: Conversation): Promise<void> {
  await database.transaction(async (transaction) => {
    await transaction
      .update(messages)
      .set({ conversationId: target.id })
      .where(eq(messages.conversationId, duplicate.id));
    await transaction.delete(conversations).where(isConversation(duplicate));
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
  phoneNumberId: string | null;
  text: string;
  sentAt: Date;
}): Promise<boolean> {
  const insertedMessages = await database
    .insert(messages)
    .values({
      id: crypto.randomUUID(),
      conversationId: message.conversationId,
      whatsappMessageId: message.whatsappMessageId,
      phoneNumberId: message.phoneNumberId,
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
  conversation: ConversationReference;
  author: 'assistant' | 'operator';
  text: string;
  /** The clinic number the message was sent from. */
  phoneNumberId: string | null;
  sendResult: SendResult;
}): Promise<void> {
  const now = new Date();
  const { sendResult } = message;

  await database.insert(messages).values({
    id: crypto.randomUUID(),
    conversationId: message.conversation.id,
    whatsappMessageId: sendResult.status === 'sent' ? sendResult.whatsappMessageId : null,
    phoneNumberId: message.phoneNumberId,
    author: message.author,
    text: message.text,
    deliveryStatus: sendResult.status,
    failureReason: sendResult.status === 'failed' ? sendResult.reason : null,
    createdAt: now,
  });
  await updateConversation(message.conversation, { lastMessageText: message.text, lastMessageAt: now });
}

export async function updateConversation(
  reference: ConversationReference,
  changes: Partial<Omit<Conversation, 'id' | 'clinicId' | 'createdAt'>>,
): Promise<void> {
  await database.update(conversations).set(changes).where(isConversation(reference));
}

export async function increaseUnreadCount(reference: ConversationReference): Promise<void> {
  await database
    .update(conversations)
    .set({ unreadCount: sql`${conversations.unreadCount} + 1` })
    .where(isConversation(reference));
}

export async function countConversationsByStatus(clinicId: string, status: ConversationStatus): Promise<number> {
  return database.$count(conversations, and(eq(conversations.clinicId, clinicId), eq(conversations.status, status)));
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
        // An update for one number never changes the messages of another one
        update.phoneNumberId ? eq(messages.phoneNumberId, update.phoneNumberId) : undefined,
        inArray(messages.deliveryStatus, allowedStatuses),
      ),
    );
}
