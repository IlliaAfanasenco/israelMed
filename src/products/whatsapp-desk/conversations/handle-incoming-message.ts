import 'server-only';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { getClinicAutoReplyRules } from '../auto-replies/auto-reply-repository';
import { chooseAutoReplies } from '../auto-replies/choose-auto-replies';
import { fillReplyPlaceholders } from '../auto-replies/fill-reply-placeholders';
import { getWhatsAppMessenger } from '../messaging/get-whatsapp-messenger';
import type { IncomingMessage } from '../webhook/webhook-payload';
import {
  findOrCreateConversation,
  increaseUnreadCount,
  saveOutgoingMessage,
  savePatientMessage,
  updateConversation,
} from './conversation-repository';
import { detectLanguage } from './detect-language';

/**
 * The heart of the desk: stores a patient's message and answers it when a rule fits.
 * With `answersAutomatically: false` the message only waits for an operator, it may be several days old.
 */
export async function handleIncomingMessage(
  clinicId: string,
  message: IncomingMessage,
  { answersAutomatically = true } = {},
): Promise<void> {
  const detectedLanguage = detectLanguage(message.text);
  const { conversation, isNew } = await findOrCreateConversation({
    clinicId,
    phoneNumber: message.phoneNumber,
    whatsappUserId: message.whatsappUserId,
    name: message.senderName,
    language: detectedLanguage,
  });

  const isFirstDelivery = await savePatientMessage({ conversationId: conversation.id, ...message });
  if (!isFirstDelivery) return;

  const language = detectedLanguage ?? conversation.language;
  const wasClosed = conversation.status === 'closed';
  const currentStatus = wasClosed ? 'automatic' : conversation.status;
  const status = currentStatus === 'automatic' && !answersAutomatically ? 'waitingForOperator' : currentStatus;
  const isLatestMessage = isNew || answersAutomatically || message.sentAt >= conversation.lastMessageAt;
  const lastPatientMessageAt =
    conversation.lastPatientMessageAt && conversation.lastPatientMessageAt > message.sentAt
      ? conversation.lastPatientMessageAt
      : message.sentAt;

  await updateConversation(conversation, {
    patientPhone: conversation.patientPhone ?? message.phoneNumber,
    whatsappUserId: conversation.whatsappUserId ?? message.whatsappUserId,
    patientName: message.senderName ?? conversation.patientName,
    language,
    status,
    lastPatientMessageAt,
    ...(isLatestMessage && { lastMessageText: message.text, lastMessageAt: message.sentAt }),
  });
  await increaseUnreadCount(conversation);

  // An operator is already responsible for this conversation
  if (status !== 'automatic') return;

  const [clinic] = await getClinicsByIds([clinicId]);
  if (!clinic) throw new Error(`Clinic ${clinicId} does not exist`);

  const { replies, callsOperator } = chooseAutoReplies({
    rules: await getClinicAutoReplyRules(clinicId),
    weeklyHours: clinic.weeklyHours,
    messageText: message.text,
    language,
    isFirstMessage: isNew || wasClosed,
    moment: new Date(),
  });

  if (callsOperator) await updateConversation(conversation, { status: 'waitingForOperator' });

  const recipient = {
    phoneNumber: conversation.patientPhone ?? message.phoneNumber,
    whatsappUserId: conversation.whatsappUserId ?? message.whatsappUserId,
  };
  const messenger = await getWhatsAppMessenger(clinicId);
  for (const reply of replies) {
    const text = fillReplyPlaceholders(reply, language, clinic.weeklyHours);
    const sendResult = await messenger.sendText(recipient, text);
    await saveOutgoingMessage({
      conversation,
      author: 'assistant',
      text,
      phoneNumberId: messenger.phoneNumberId,
      sendResult,
    });
  }
}
