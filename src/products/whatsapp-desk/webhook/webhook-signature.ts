import { createHmac, timingSafeEqual } from 'node:crypto';

/** Checks that a webhook request was really sent by Meta: HMAC-SHA256 of the raw body. */
export function isWebhookSignatureValid(rawBody: string, signatureHeader: string | null, appSecret: string): boolean {
  const expectedSignature = Buffer.from(`sha256=${createHmac('sha256', appSecret).update(rawBody).digest('hex')}`);
  const receivedSignature = Buffer.from(signatureHeader ?? '');
  return (
    receivedSignature.length === expectedSignature.length && timingSafeEqual(receivedSignature, expectedSignature)
  );
}
