import type { NextRequest } from 'next/server';
import { environment } from '@/config/environment';
import { areSecretsEqual } from '@/products/whatsapp-desk/authentication/session-token';
import { applyDeliveryUpdate } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { handleIncomingMessage } from '@/products/whatsapp-desk/conversations/handle-incoming-message';
import { findClinicIdByNumber } from '@/products/whatsapp-desk/messaging/number-repository';
import { parseWebhookPayload } from '@/products/whatsapp-desk/webhook/webhook-payload';
import { isWebhookSignatureValid } from '@/products/whatsapp-desk/webhook/webhook-signature';

/** Meta calls this once, when the webhook address is saved in the App Dashboard. */
export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const verifyToken = environment.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
  const isVerified =
    verifyToken !== undefined &&
    searchParams.get('hub.mode') === 'subscribe' &&
    areSecretsEqual(searchParams.get('hub.verify_token') ?? '', verifyToken);

  return isVerified
    ? new Response(searchParams.get('hub.challenge') ?? '', { headers: { 'Content-Type': 'text/plain' } })
    : new Response('Forbidden', { status: 403 });
}

/** Receives new messages and delivery updates. After an error Meta sends the same request again. */
export async function POST(request: NextRequest) {
  const appSecret = environment.WHATSAPP_APP_SECRET;
  if (!appSecret) return new Response('The webhook is not configured', { status: 503 });

  const rawBody = await request.text();
  if (!isWebhookSignatureValid(rawBody, request.headers.get('x-hub-signature-256'), appSecret)) {
    return new Response('Invalid signature', { status: 401 });
  }

  const { incomingMessages, deliveryUpdates } = parseWebhookPayload(JSON.parse(rawBody));
  let hasUnknownNumber = false;
  for (const message of incomingMessages) {
    const clinicId = message.phoneNumberId && (await findClinicIdByNumber(message.phoneNumberId));
    if (clinicId) await handleIncomingMessage(clinicId, message);
    else hasUnknownNumber = true;
  }
  for (const update of deliveryUpdates) await applyDeliveryUpdate(update);

  // Meta repeats the request after an error, so a message to a number without a clinic is not lost
  return hasUnknownNumber ? new Response('Unknown number', { status: 503 }) : new Response('OK');
}
