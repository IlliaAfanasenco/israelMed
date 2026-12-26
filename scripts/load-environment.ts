import { existsSync, mkdirSync } from 'node:fs';

/** Import this file first: Next.js reads .env.local by itself, but separate scripts do not. */
if (existsSync('.env.local')) process.loadEnvFile('.env.local');

mkdirSync('data', { recursive: true });
