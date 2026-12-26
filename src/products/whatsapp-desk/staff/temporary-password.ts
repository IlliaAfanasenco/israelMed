import 'server-only';
import { randomInt } from 'node:crypto';
import { hashPassword } from '../authentication/password-hash';
import { TEMPORARY_PASSWORD_DAYS } from './temporary-password-days';

/** Without characters that look alike, such as 0 and o or 1 and l: people often retype it. */
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** For example "kq7m-x2vd-9hpt-c4rn". It is shown once and stored only as a hash. */
export async function createTemporaryPassword() {
  const createGroup = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  const temporaryPassword = Array.from({ length: 4 }, createGroup).join('-');
  return {
    temporaryPassword,
    accountFields: {
      passwordHash: await hashPassword(temporaryPassword),
      mustChangePassword: true,
      temporaryPasswordExpiresAt: new Date(Date.now() + TEMPORARY_PASSWORD_DAYS * 24 * 60 * 60 * 1000),
    },
  };
}
