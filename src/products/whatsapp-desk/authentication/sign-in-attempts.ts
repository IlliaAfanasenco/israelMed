import 'server-only';

const MAXIMUM_FAILED_ATTEMPTS = 10;
const BLOCK_LENGTH_IN_MS = 15 * 60 * 1000;

/**
 * Slows down password guessing. The counter is shared by all visitors and lives in the memory
 * of one server process. With several servers, move it to a shared store such as Redis.
 */
let failedAttempts: number[] = [];

export function areSignInAttemptsExhausted(): boolean {
  const blockStart = Date.now() - BLOCK_LENGTH_IN_MS;
  failedAttempts = failedAttempts.filter((attemptTime) => attemptTime > blockStart);
  return failedAttempts.length >= MAXIMUM_FAILED_ATTEMPTS;
}

export function recordFailedSignIn(): void {
  failedAttempts.push(Date.now());
}
