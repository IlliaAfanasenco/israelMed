import 'server-only';
import { getAutoReplyRules } from '../auto-replies/auto-reply-repository';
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

/** The heart of the desk: stores a patient's message and answers it when a rule fits. */
export async function handleIncomingMessage(clinicId: string, message: IncomingMessage): Promise<void> {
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
  const status = wasClosed ? 'automatic' : conversation.status;

  await updateConversation(conversation.id, {
    patientPhone: conversation.patientPhone ?? message.phoneNumber,
    whatsappUserId: conversation.whatsappUserId ?? message.whatsappUserId,
    patientName: message.senderName ?? conversation.patientName,
    language,
    status,
    lastMessageText: message.text,
    lastMessageAt: message.sentAt,
    lastPatientMessageAt: message.sentAt,
  });
  await increaseUnreadCount(conversation.id);

  // An operator is already responsible for this conversation
  if (status !== 'automatic') return;

  const { replies, callsOperator } = chooseAutoReplies({
    rules: await getAutoReplyRules(),
    messageText: message.text,
    language,
    isFirstMessage: isNew || wasClosed,
    moment: new Date(),
  });

  if (callsOperator) await updateConversation(conversation.id, { status: 'waitingForOperator' });

  const recipient = {
    phoneNumber: conversation.patientPhone ?? message.phoneNumber,
    whatsappUserId: conversation.whatsappUserId ?? message.whatsappUserId,
  };
  for (const reply of replies) {
    const text = fillReplyPlaceholders(reply, language);
    const sendResult = await getWhatsAppMessenger().sendText(recipient, text);
    await saveOutgoingMessage({ conversationId: conversation.id, author: 'assistant', text, sendResult });
  }
}
