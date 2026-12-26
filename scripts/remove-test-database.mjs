import { rmSync } from 'node:fs';

/** Browser tests always start with an empty database. */
for (const suffix of ['', '-wal', '-shm']) rmSync(`data/browser-tests.db${suffix}`, { force: true });
