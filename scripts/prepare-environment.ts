import { copyFileSync, existsSync } from 'node:fs';

/** Creates .env.local. An existing file is never changed. */
if (existsSync('.env.local')) {
  console.log('.env.local already exists, leaving it as it is.');
} else {
  copyFileSync('.env.example', '.env.local');
  console.log('Created .env.local.');
}
