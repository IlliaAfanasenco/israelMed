import { defineConfig } from '@playwright/test';

/** Set BROWSER_PATH to use an installed Chrome instead of the browser downloaded by Playwright. */
const executablePath = process.env.BROWSER_PATH;

// The tests use their own port and database, so they never touch the data of the running project
const port = 3100;
const testEnvironment = {
  SITE_URL: `http://localhost:${port}`,
  DATABASE_URL: 'file:./data/browser-tests.db',
  ADMIN_PASSWORD: 'browser-tests',
  ADMIN_SESSION_SECRET: 'browser-tests-secret',
  WHATSAPP_ACCESS_TOKEN: '',
  WHATSAPP_APP_SECRET: 'browser-tests-app-secret',
  WHATSAPP_PHONE_NUMBER_ID: '',
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: 'browser-tests-token',
};

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  use: {
    baseURL: testEnvironment.SITE_URL,
    locale: 'en-US',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: `node scripts/remove-test-database.mjs && npm run database:migrate && npm run database:seed && npm run build && npx next start --port ${port}`,
    url: testEnvironment.SITE_URL,
    env: testEnvironment,
    timeout: 180_000,
  },
});
