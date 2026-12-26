import { z } from 'zod';

const messageSchema = z.looseObject({
  id: z.string(),
  type: z.string(),
  from: z.string().optional(),
  from_user_id: z.string().optional(),
  timestamp: z.string(),
  text: z.object({ body: z.string() }).optional(),
  button: z.object({ text: z.string() }).optional(),
  interactive: z
    .looseObject({
      button_reply: z.object({ title: z.string() }).optional(),
      list_reply: z.object({ title: z.string() }).optional(),
    })
    .optional(),
});

const deliveryUpdateSchema = z.looseObject({
  id: z.string(),
  status: z.string(),
  errors: z.array(z.looseObject({ title: z.string().optional() })).optional(),
});

const contactSchema = z.looseObject({
  wa_id: z.string().optional(),
  user_id: z.string().optional(),
  profile: z.looseObject({ name: z.string().optional() }).optional(),
});

const payloadSchema = z.object({
  entry: z.array(
    z.looseObject({
      changes: z.array(
        z.looseObject({
          field: z.string(),
          value: z.looseObject({
            metadata: z.looseObject({ phone_number_id: z.string() }).optional(),
            contacts: z.array(contactSchema).optional(),
            messages: z.array(messageSchema).optional(),
            statuses: z.array(deliveryUpdateSchema).optional(),
          }),
        }),
      ),
    }),
  ),
});

type WebhookMessage = z.infer<typeof messageSchema>;
type WebhookContact = z.infer<typeof contactSchema>;

export interface IncomingMessage {
  whatsappMessageId: string;
  /** The clinic number that received the message. */
  phoneNumberId: string | null;
  phoneNumber: string | null;
  whatsappUserId: string | null;
  senderName: string | null;
  text: string;
  sentAt: Date;
}

export interface DeliveryUpdate {
  /** The clinic number that sent the message. */
  phoneNumberId: string | null;
  whatsappMessageId: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  failureReason: string | null;
}

export interface WebhookEvents {
  incomingMessages: IncomingMessage[];
  deliveryUpdates: DeliveryUpdate[];
}

/** Service messages that need no answer from the clinic. */
const ignoredMessageTypes = new Set(['reaction', 'system', 'unsupported']);

const knownDeliveryStatuses = ['sent', 'delivered', 'read', 'failed'] as const;

/** Turns the nested WhatsApp payload into simple lists of messages and delivery updates. */
export function parseWebhookPayload(payload: unknown): WebhookEvents {
  const events: WebhookEvents = { incomingMessages: [], deliveryUpdates: [] };

  const changes = payloadSchema.parse(payload).entry.flatMap((entry) => entry.changes);
  for (const { field, value } of changes) {
    if (field !== 'messages') continue;

    for (const message of value.messages ?? []) {
      const incomingMessage = toIncomingMessage(message, value.contacts ?? [], value.metadata?.phone_number_id);
      if (incomingMessage) events.incomingMessages.push(incomingMessage);
    }

    for (const update of value.statuses ?? []) {
      const status = knownDeliveryStatuses.find((knownStatus) => knownStatus === update.status);
      if (status) {
        events.deliveryUpdates.push({
          phoneNumberId: value.metadata?.phone_number_id ?? null,
          whatsappMessageId: update.id,
          status,
          failureReason: update.errors?.[0]?.title ?? null,
        });
      }
    }
  }

  return events;
}

function toIncomingMessage(
  message: WebhookMessage,
  contacts: WebhookContact[],
  phoneNumberId: string | undefined,
): IncomingMessage | null {
  if (ignoredMessageTypes.has(message.type) || (!message.from && !message.from_user_id)) return null;

  const contact = contacts.find(
    ({ wa_id, user_id }) =>
      (message.from_user_id && user_id === message.from_user_id) || (message.from && wa_id === message.from),
  );

  return {
    whatsappMessageId: message.id,
    phoneNumberId: phoneNumberId ?? null,
    phoneNumber: message.from ?? null,
    whatsappUserId: message.from_user_id ?? contact?.user_id ?? null,
    senderName: contact?.profile?.name ?? null,
    text: getMessageText(message),
    sentAt: new Date(Number(message.timestamp) * 1000),
  };
}

/** Photos, voice messages and files are shown as "[image]", "[audio]" and so on. */
function getMessageText(message: WebhookMessage): string {
  return (
    message.text?.body ??
    message.button?.text ??
    message.interactive?.button_reply?.title ??
    message.interactive?.list_reply?.title ??
    `[${message.type}]`
  );
}
