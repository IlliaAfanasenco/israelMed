import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { normalizePhoneNumber } from '@/core/phone/phone-number';
import { createSessionToken, isSessionTokenValid } from '@/products/whatsapp-desk/authentication/session-token';
import { isWebhookSignatureValid } from '@/products/whatsapp-desk/webhook/webhook-signature';

describe('administrator session', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const token = createSessionToken('secret', now);

  it('accepts only an unexpired token signed with our secret', () => {
    expect(isSessionTokenValid(token, 'secret', now)).toBe(true);
    expect(isSessionTokenValid(token, 'another secret', now)).toBe(false);
    expect(isSessionTokenValid(token, 'secret', new Date('2026-12-18T10:00:00Z'))).toBe(false);
    expect(isSessionTokenValid(`9999999999999.${token.split('.')[1]}`, 'secret', now)).toBe(false);
    expect(isSessionTokenValid(undefined, 'secret', now)).toBe(false);
  });
});

describe('webhook signature', () => {
  it('detects a changed body and a missing header', () => {
    const signature = `sha256=${createHmac('sha256', 'app-secret').update('{"a":1}').digest('hex')}`;
    expect(isWebhookSignatureValid('{"a":1}', signature, 'app-secret')).toBe(true);
    expect(isWebhookSignatureValid('{"a":2}', signature, 'app-secret')).toBe(false);
    expect(isWebhookSignatureValid('{"a":1}', null, 'app-secret')).toBe(false);
  });
});

describe('normalizePhoneNumber', () => {
  it.each([
    ['050-123-4567', '972501234567'],
    ['+972 (0)50 123 4567', '972501234567'],
    ['00972501234567', '972501234567'],
    ['+49 151 23456789', '4915123456789'],
    ['12345', null],
    ['call me', null],
  ])('%s → %s', (typedNumber, expectedNumber) => {
    expect(normalizePhoneNumber(typedNumber)).toBe(expectedNumber);
  });
});
