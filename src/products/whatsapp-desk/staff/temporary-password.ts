import 'server-only';
import { randomInt } from 'node:crypto';

/** Without characters that look alike, such as 0 and o or 1 and l: people often retype it. */
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** For example "kq7m-x2vd-9hpt-c4rn". It is shown once and stored only as a hash. */
export function createTemporaryPassword(): string {
  const createGroup = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return Array.from({ length: 4 }, createGroup).join('-');
}
