'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { normalizePhoneNumber } from '@/core/phone/phone-number';
import { requireClinicAccess } from '../authentication/clinic-access';
import { getWhatsAppMessenger, isWhatsAppConnected } from '../messaging/get-whatsapp-messenger';
import { findConversation, saveOutgoingMessage, updateConversation } from './conversation-repository';
import { handleIncomingMessage } from './handle-incoming-message';
import { isReplyWindowOpen } from './reply-window';

const messageTextSchema = z.string().trim().min(1).max(4096);

export type OperatorReplyError = 'invalidText' | 'windowClosed' | 'notDelivered';

/** Returns null on success. The conversation is taken over by the operator. */
export async function sendOperatorReply(conversationId: string, text: string): Promise<OperatorReplyError | null> {
  const { clinic } = await requireClinicAccess();

  const parsedText = messageTextSchema.safeParse(text);
  const conversation = await findConversation({ id: z.string().parse(conversationId), clinicId: clinic.id });
  if (!parsedText.success || !conversation) return 'invalidText';
  if (!isReplyWindowOpen(conversation.lastPatientMessageAt, new Date())) return 'windowClosed';

  const messenger = await getWhatsAppMessenger(clinic.id);
  const sendResult = await messenger.sendText(
    { phoneNumber: conversation.patientPhone, whatsappUserId: conversation.whatsappUserId },
    parsedText.data,
  );
  await saveOutgoingMessage({
    conversation,
    author: 'operator',
    text: parsedText.data,
    phoneNumberId: messenger.phoneNumberId,
    sendResult,
  });
  await updateConversation(conversation, { status: 'withOperator' });
  revalidatePath('/', 'layout');
  return sendResult.status === 'failed' ? 'notDelivered' : null;
}

const changeableStatusSchema = z.enum(['automatic', 'withOperator', 'closed']);

export async function changeConversationStatus(
  conversationId: string,
  status: z.infer<typeof changeableStatusSchema>,
): Promise<void> {
  const { clinic } = await requireClinicAccess();
  const reference = { id: z.string().parse(conversationId), clinicId: clinic.id };
  await updateConversation(reference, { status: changeableStatusSchema.parse(status) });
  revalidatePath('/', 'layout');
}

export async function markConversationAsRead(conversationId: string): Promise<void> {
  const { clinic } = await requireClinicAccess();
  const reference = { id: z.string().parse(conversationId), clinicId: clinic.id };
  await updateConversation(reference, { unreadCount: 0 });
  revalidatePath('/', 'layout');
}

export type TestMessageError = 'invalidData' | 'whatsappConnected';

/** Plays the role of a patient. Works only while WhatsApp is not connected, so real replies are never sent. */
export async function sendTestMessage(input: {
  phone: string;
  name: string;
  text: string;
}): Promise<TestMessageError | null> {
  const { clinic } = await requireClinicAccess();
  if (await isWhatsAppConnected(clinic.id)) return 'whatsappConnected';

  const phoneNumber = normalizePhoneNumber(input.phone);
  const parsedText = messageTextSchema.safeParse(input.text);
  if (!phoneNumber || !parsedText.success) return 'invalidData';

  await handleIncomingMessage(clinic.id, {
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
