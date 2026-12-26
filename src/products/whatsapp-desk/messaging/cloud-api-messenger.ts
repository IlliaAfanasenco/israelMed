import 'server-only';
import { z } from 'zod';
import type { MessageRecipient, SendResult, TemplateMessage, WhatsAppMessenger } from './whatsapp-messenger';

const REQUEST_TIMEOUT_IN_MS = 10_000;

interface CloudApiSettings {
  accessToken: string;
  phoneNumberId: string;
  graphApiVersion: string;
}

const successSchema = z.object({ messages: z.array(z.object({ id: z.string() })).min(1) });
const errorSchema = z.object({ error: z.object({ message: z.string(), code: z.number().optional() }) });

/** Sends messages through the official WhatsApp Cloud API. */
export function createCloudApiMessenger(settings: CloudApiSettings): WhatsAppMessenger {
  const endpoint = `https://graph.facebook.com/${settings.graphApiVersion}/${settings.phoneNumberId}/messages`;

  async function send(recipient: MessageRecipient, content: Record<string, unknown>): Promise<SendResult> {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${settings.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          ...getRecipientField(recipient),
          ...content,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      });
      const responseBody: unknown = await response.json().catch(() => null);

      const success = successSchema.safeParse(responseBody);
      if (response.ok && success.success) {
        return { status: 'sent', whatsappMessageId: success.data.messages[0]!.id };
      }

      const failure = errorSchema.safeParse(responseBody);
      return {
        status: 'failed',
        reason: failure.success ? failure.data.error.message : `WhatsApp answered with HTTP ${response.status}`,
      };
    } catch (error) {
      return { status: 'failed', reason: error instanceof Error ? error.message : 'Unknown network error' };
    }
  }

  return {
    phoneNumberId: settings.phoneNumberId,
    sendText: (recipient, text) => send(recipient, { type: 'text', text: { body: text, preview_url: false } }),
    sendTemplate: (recipient, template) => send(recipient, buildTemplateContent(template)),
  };
}

function getRecipientField({ phoneNumber, whatsappUserId }: MessageRecipient): Record<string, string> {
  if (phoneNumber) return { to: `+${phoneNumber}` };
  if (whatsappUserId) return { recipient: whatsappUserId };
  throw new Error('The recipient has neither a phone number nor a WhatsApp user ID');
}

function buildTemplateContent({ name, language, bodyParameters }: TemplateMessage) {
  return {
    type: 'template',
    template: {
      name,
      language: { code: language },
      components: [
        { type: 'body', parameters: bodyParameters.map((text) => ({ type: 'text', text })) },
      ],
    },
  };
}
