import 'server-only';
import { environment } from '@/config/environment';
import { readAccessToken } from './access-token';
import { createCloudApiMessenger } from './cloud-api-messenger';
import { findClinicNumber } from './number-repository';
import type { WhatsAppMessenger } from './whatsapp-messenger';

/** Used while the clinic has no number or its token is empty: messages are stored, but nobody receives them. */
const createSimulatedMessenger = (phoneNumberId: string | null): WhatsAppMessenger => ({
  phoneNumberId,
  sendText: async () => ({ status: 'simulated' }),
  sendTemplate: async () => ({ status: 'simulated' }),
});

/** Sends messages from the number of this clinic, never from the number of another one. */
export async function getWhatsAppMessenger(clinicId: string): Promise<WhatsAppMessenger> {
  const number = await findClinicNumber(clinicId);
  const accessToken = number && readAccessToken(number.accessTokenVariable);
  if (!accessToken) return createSimulatedMessenger(number?.phoneNumberId ?? null);

  return createCloudApiMessenger({
    accessToken,
    phoneNumberId: number.phoneNumberId,
    graphApiVersion: environment.WHATSAPP_GRAPH_API_VERSION,
  });
}

export async function isWhatsAppConnected(clinicId: string): Promise<boolean> {
  const number = await findClinicNumber(clinicId);
  return number !== undefined && readAccessToken(number.accessTokenVariable) !== undefined;
}
