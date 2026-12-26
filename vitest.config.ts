import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // This package only guards client bundles, tests run on the server
      'server-only': fileURLToPath(new URL('./tests/unit/server-only-stub.ts', import.meta.url)),
    },
  },
  test: {
    setupFiles: ['tests/unit/setup-database.ts'],
    include: ['tests/unit/**/*.test.ts'],
    server: { deps: { inline: ['next-intl'] } },
  },
});
