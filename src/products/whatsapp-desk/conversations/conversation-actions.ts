'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { normalizePhoneNumber } from '@/core/phone/phone-number';
import { requireAdministrator } from '../authentication/administrator-session';
import { getWhatsAppMessenger, isWhatsAppConnected } from '../messaging/get-whatsapp-messenger';
import { findConversation, saveOutgoingMessage, updateConversation } from './conversation-repository';
import { handleIncomingMessage } from './handle-incoming-message';
import { isReplyWindowOpen } from './reply-window';

const messageTextSchema = z.string().trim().min(1).max(4096);

export type OperatorReplyError = 'invalidText' | 'windowClosed' | 'notDelivered';

/** Returns null on success. The conversation is taken over by the operator. */
export async function sendOperatorReply(conversationId: string, text: string): Promise<OperatorReplyError | null> {
  await requireAdministrator();

  const parsedText = messageTextSchema.safeParse(text);
  const conversation = await findConversation(z.string().parse(conversationId));
  if (!parsedText.success || !conversation) return 'invalidText';
  if (!isReplyWindowOpen(conversation.lastPatientMessageAt, new Date())) return 'windowClosed';

  const sendResult = await getWhatsAppMessenger().sendText(
    { phoneNumber: conversation.patientPhone, whatsappUserId: conversation.whatsappUserId },
    parsedText.data,
  );
  await saveOutgoingMessage({
    conversationId: conversation.id,
    author: 'operator',
    text: parsedText.data,
    sendResult,
  });
  await updateConversation(conversation.id, { status: 'withOperator' });
  revalidatePath('/', 'layout');
  return sendResult.status === 'failed' ? 'notDelivered' : null;
}

const changeableStatusSchema = z.enum(['automatic', 'withOperator', 'closed']);

export async function changeConversationStatus(
  conversationId: string,
  status: z.infer<typeof changeableStatusSchema>,
): Promise<void> {
  await requireAdministrator();
  await updateConversation(z.string().parse(conversationId), { status: changeableStatusSchema.parse(status) });
  revalidatePath('/', 'layout');
}

export async function markConversationAsRead(conversationId: string): Promise<void> {
  await requireAdministrator();
  await updateConversation(z.string().parse(conversationId), { unreadCount: 0 });
  revalidatePath('/', 'layout');
}

export type TestMessageError = 'invalidData' | 'whatsappConnected';

/** Plays the role of a patient. Works only while WhatsApp is not connected, so real replies are never sent. */
export async function sendTestMessage(input: {
  phone: string;
  name: string;
  text: string;
}): Promise<TestMessageError | null> {
  await requireAdministrator();
  if (isWhatsAppConnected()) return 'whatsappConnected';

  const phoneNumber = normalizePhoneNumber(input.phone);
  const parsedText = messageTextSchema.safeParse(input.text);
  if (!phoneNumber || !parsedText.success) return 'invalidData';

  await handleIncomingMessage('palm-dental-center', {
    phoneNumberId: null,
    whatsappMessageId: `test-${crypto.randomUUID()}`,
    phoneNumber,
    whatsappUserId: null,
    senderName: input.name.trim().slice(0, 80) || null,
    text: parsedText.data,
    sentAt: new Date(),
  });
  revalidatePath('/', 'layout');
  return null;
}
