import 'server-only';
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';

export const MINIMUM_PASSWORD_LENGTH = 12;
export const MAXIMUM_PASSWORD_LENGTH = 200;

const KEY_LENGTH = 32;
/** About 64 MB of memory for each check: guessing passwords from a stolen database is slow. */
const settings = { cost: 2 ** 16, blockSize: 8, parallelization: 2 };

function deriveKey(password: string, salt: Buffer, { cost, blockSize, parallelization }: typeof settings): Promise<Buffer> {
  const options: ScryptOptions = { cost, blockSize, parallelization, maxmem: 256 * cost * blockSize };
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/** Returns "scrypt$cost$blockSize$parallelization$salt$key". The settings can be raised later. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, settings);
  const { cost, blockSize, parallelization } = settings;
  return ['scrypt', cost, blockSize, parallelization, salt.toString('base64url'), key.toString('base64url')].join('$');
}

export async function isPasswordCorrect(password: string, passwordHash: string): Promise<boolean> {
  const [algorithm, cost, blockSize, parallelization, salt, key] = passwordHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !key) return false;

  const expectedKey = Buffer.from(key, 'base64url');
  const actualKey = await deriveKey(password, Buffer.from(salt, 'base64url'), {
    cost: Number(cost),
    blockSize: Number(blockSize),
    parallelization: Number(parallelization),
  });
  return expectedKey.length === actualKey.length && timingSafeEqual(expectedKey, actualKey);
}

let unusedPasswordHash: Promise<string> | undefined;

/** Takes as long as a real check, so the answer time does not tell which emails exist. */
export async function pretendToCheckPassword(password: string): Promise<false> {
  unusedPasswordHash ??= hashPassword(randomBytes(16).toString('hex'));
  await isPasswordCorrect(password, await unusedPasswordHash);
  return false;
}
