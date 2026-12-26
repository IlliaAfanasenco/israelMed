import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/** Creates .env.local with random secrets. An existing file is never changed. */
if (existsSync('.env.local')) {
  console.log('.env.local already exists, leaving it as it is.');
} else {
  const password = randomBytes(9).toString('base64url');
  const settings = readFileSync('.env.example', 'utf8')
    .replace(/^ADMIN_PASSWORD=$/m, `ADMIN_PASSWORD=${password}`)
    .replace(/^ADMIN_SESSION_SECRET=$/m, `ADMIN_SESSION_SECRET=${randomBytes(32).toString('hex')}`);
  writeFileSync('.env.local', settings, { mode: 0o600 });
  console.log(`Created .env.local. Admin panel password: ${password}`);
}
