import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/** Compares secrets in constant time. Hashing first makes both values the same length. */
export function areSecretsEqual(first: string, second: string): boolean {
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(first), hash(second));
}

/** Checks that a webhook request was really sent by Meta: HMAC-SHA256 of the raw body. */
export function isWebhookSignatureValid(rawBody: string, signatureHeader: string | null, appSecret: string): boolean {
  const expectedSignature = `sha256=${createHmac('sha256', appSecret).update(rawBody).digest('hex')}`;
  return areSecretsEqual(signatureHeader ?? '', expectedSignature);
}
