import type { Locale } from '@/i18n/routing';

/** At least one identifier is always known. The phone number is preferred. */
export interface MessageRecipient {
  phoneNumber: string | null;
  whatsappUserId: string | null;
}

export interface TemplateMessage {
  name: string;
  language: Locale;
  /** Values for {{1}}, {{2}}... in the template body. */
  bodyParameters: string[];
}

export type SendResult =
  | { status: 'sent'; whatsappMessageId: string }
  | { status: 'simulated' }
  | { status: 'failed'; reason: string };

/** Everything the desk needs from WhatsApp. Another provider only has to implement this interface. */
export interface WhatsAppMessenger {
  /** The number that sends the messages. Null when the clinic has none. */
  phoneNumberId: string | null;
  /** Free-form text, allowed only within 24 hours after the patient's last message. */
  sendText(recipient: MessageRecipient, text: string): Promise<SendResult>;
  /** A template approved by Meta, allowed at any time. */
  sendTemplate(recipient: MessageRecipient, template: TemplateMessage): Promise<SendResult>;
}
