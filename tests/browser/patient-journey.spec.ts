import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';

/** A one-pixel picture instead of real map tiles, so the tests work without the internet. */
const mapTile = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

test.beforeEach(async ({ context }) => {
  await context.route('https://tile.openstreetmap.org/**', (route) =>
    route.fulfill({ body: mapTile, contentType: 'image/png' }),
  );
});

test('a patient books a visit and the clinic confirms it', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('8 clinics')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  await page.getByLabel('Health fund', { exact: true }).selectOption('leumit');
  await expect(page.getByText('3 clinics')).toBeVisible();
  await expect(page.locator('.clinic-pin')).toHaveCount(3);

  await page.getByRole('button', { name: 'Palm Dental Center', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Request appointment' }).click();
  await expect(page.getByText('Step 1 of 2')).toBeVisible();
  await expect(page.getByLabel('Your name')).toHaveCount(0);
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Step 2 of 2')).toBeVisible();
  await page.getByLabel('Your name').fill('Browser Test');
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByLabel('Your name')).toHaveValue('Browser Test');
  await page.getByLabel('Phone number').fill('050-000-0007');
  await page.getByLabel(/WhatsApp/).check();
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'My visits' }).click();
  await expect(page.getByText('Waiting for the clinic')).toBeVisible();

  await page.goto('/admin/appointments');
  await expect(page).toHaveURL(/sign-in/);
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('a wrong password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Wrong email or password.')).toBeVisible();
  await page.getByLabel('Password').fill('browser-tests-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: /Palm Dental Center/ }).click();
  await page.getByRole('link', { name: /Appointments/ }).click();
  await page.getByRole('article').filter({ hasText: 'Browser Test' }).getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Done. The message is in Conversations.')).toBeVisible();

  await page.goto('/visits');
  await expect(page.getByText('Confirmed', { exact: true })).toBeVisible();
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Cancel visit' }).click();
  await expect(page.getByText('Cancelled', { exact: true })).toBeVisible();
});

test('the street map loads tiles for other cities', async ({ page }) => {
  await page.goto('/?city=haifa');
  await expect(page.locator('.leaflet-tile-loaded').first()).toBeAttached();
  await expect(page.locator('.clinic-pin')).toHaveCount(4);
});

test('Hebrew is shown from right to left', async ({ page }) => {
  await page.goto('/he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('מרפאות שיניים בתל אביב');
});

test('the whole clinic card opens the details, the heart and "Compare" do not', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('article').filter({ hasText: 'Cedar Dental Studio' });
  const dialog = page.getByRole('dialog', { name: 'Cedar Dental Studio' });

  await card.getByRole('button', { name: 'Save Cedar Dental Studio' }).click();
  await card.getByLabel('Compare Cedar Dental Studio').check();
  await expect(card.getByRole('button', { name: 'Save Cedar Dental Studio' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog).toHaveCount(0);

  await card.click({ position: { x: 60, y: 60 } });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);

  await card.getByRole('button', { name: 'Cedar Dental Studio', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toBeVisible();
});

test('desktop shows at least three compact clinic cards', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/ru');
  const thirdCard = (await page.getByRole('article').nth(2).boundingBox())!;
  expect(thirdCard.height).toBeLessThanOrEqual(190);
  expect(thirdCard.y + thirdCard.height).toBeLessThanOrEqual(800);
});

test('the map button on a phone does not cover the clinic list', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ru');
  const button = (await page.getByRole('button', { name: 'Карта', exact: true }).boundingBox())!;
  const listBottom = await page
    .getByRole('article')
    .first()
    .evaluate((card) => card.closest('.overflow-y-auto')!.getBoundingClientRect().bottom);
  expect(button.y).toBeGreaterThanOrEqual(listBottom);
});

for (const [path, streetName] of [['/', 'Dizengoff St'], ['/ru', 'Дизенгоф'], ['/he', 'דיזנגוף']] as const) {
  test(`${path} labels the drawn map in its own language`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.map-label', { hasText: streetName }).first()).toBeVisible();
  });
}

test('the comparison highlights differences and can hide equal rows', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Compare Cedar Dental Studio').check();
  await page.getByLabel('Compare Olive Family Dental').check();
  await page.goto('/compare');
  await expect(page.getByRole('rowheader', { name: 'Implants (different)' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Hebrew' })).toBeVisible();
  await page.getByRole('switch', { name: 'Only differences' }).click();
  await expect(page.getByRole('rowheader', { name: 'Hebrew' })).toHaveCount(0);
  await expect(page.getByRole('rowheader', { name: 'Implants (different)' })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const path of ['/', '/he', '/ru/compare', '/ru/how-it-works', '/he/clinics/palm-dental-center']) {
  test(`${path} fits a phone screen`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}

test('the phone map shows a clinic popup inside the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ru');
  await page.getByRole('button', { name: 'Карта', exact: true }).click();
  await page.locator('.clinic-pin').first().click();
  const closeButton = page.locator('.clinic-popup').getByRole('button', { name: 'Закрыть' });
  await expect(closeButton).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: 'test-results/phone-map.png' });
  await closeButton.click();
  await expect(page.locator('.clinic-popup')).toHaveCount(0);
});

test('the webhook accepts only signed requests', async ({ request }) => {
  const verification = '/api/whatsapp/webhook?hub.mode=subscribe&hub.challenge=42&hub.verify_token=';
  expect(await (await request.get(`${verification}browser-tests-token`)).text()).toBe('42');
  expect((await request.get(`${verification}wrong`)).status()).toBe(403);

  const body = JSON.stringify({
    entry: [{ changes: [{ field: 'messages', value: { messages: [{ id: 'wamid.browser', type: 'text', from: '972500000008', timestamp: '1798000000', text: { body: 'Hello' } }] } }] }],
  });
  const signature = `sha256=${createHmac('sha256', 'browser-tests-app-secret').update(body).digest('hex')}`;
  const send = (header: string) =>
    request.post('/api/whatsapp/webhook', {
      data: Buffer.from(body),
      headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': header },
    });
  expect((await send('sha256=wrong')).status()).toBe(401);
  // The number belongs to no clinic: Meta must send the message again later
  expect((await send(signature)).status()).toBe(503);
});
