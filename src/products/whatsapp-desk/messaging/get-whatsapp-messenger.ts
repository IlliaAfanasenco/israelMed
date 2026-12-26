import 'server-only';
import { environment } from '@/config/environment';
import { createCloudApiMessenger } from './cloud-api-messenger';
import type { WhatsAppMessenger } from './whatsapp-messenger';

/** Used until the Cloud API is configured: messages are stored, but nobody receives them. */
const simulatedMessenger: WhatsAppMessenger = {
  sendText: async () => ({ status: 'simulated' }),
  sendTemplate: async () => ({ status: 'simulated' }),
};

export function isWhatsAppConnected(): boolean {
  return Boolean(environment.WHATSAPP_ACCESS_TOKEN && environment.WHATSAPP_PHONE_NUMBER_ID);
}

export function getWhatsAppMessenger(): WhatsAppMessenger {
  const { WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_API_VERSION } = environment;
  if (!WHATSAPP_ACCESS_TOKEN || !WHATSAPP_PHONE_NUMBER_ID) return simulatedMessenger;

  return createCloudApiMessenger({
    accessToken: WHATSAPP_ACCESS_TOKEN,
    phoneNumberId: WHATSAPP_PHONE_NUMBER_ID,
    graphApiVersion: WHATSAPP_GRAPH_API_VERSION,
  });
}
