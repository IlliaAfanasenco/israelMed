import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { signIn } from './sign-in';

test.beforeEach(({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
});

test('a new operator signs in with a temporary password and must change it first', async ({ page, browser, baseURL }) => {
  await signIn(page, 'admin@example.com');
  await page.getByRole('link', { name: 'Staff' }).click();
  await page.getByLabel('Name').fill('Palm Operator');
  await page.getByLabel('Email').fill('palm@example.com');
  await page.getByLabel('Clinic', { exact: true }).first().selectOption('palm-dental-center');
  await page.getByRole('button', { name: 'Add' }).click();
  const dialog = page.getByRole('dialog', { name: 'Temporary password' });
  const temporaryPassword = await dialog.locator('code').innerText();
  await dialog.getByRole('button', { name: 'I have saved it' }).click();
  await expect(page.getByRole('article').filter({ hasText: 'palm@example.com' })).toContainText('Palm Dental Center');
  await page.reload();
  expect(await page.content()).not.toContain(temporaryPassword);

  const operatorPage = await (await browser.newContext({ baseURL })).newPage();
  await signIn(operatorPage, 'palm@example.com', temporaryPassword);
  for (const path of ['/admin', '/admin/conversations', '/admin/appointments']) {
    await operatorPage.goto(path);
    await expect(operatorPage).toHaveURL(/admin\/password/);
  }
  await operatorPage.getByLabel('Current password').fill(temporaryPassword);
  await operatorPage.getByLabel(/^New password/).fill('palm operator password');
  await operatorPage.getByLabel('Repeat the new password').fill('palm operator password');
  await operatorPage.getByRole('button', { name: 'Change the password' }).click();
  await expect(operatorPage.getByRole('complementary').getByText('Palm Dental Center')).toBeVisible();
  await expect(operatorPage.getByRole('link', { name: 'Staff' })).toHaveCount(0);
});

test('a clinic administrator changes the hours, the photo and an auto-reply', async ({ page }) => {
  await signIn(page, 'cedar-admin@example.com');
  await page.getByRole('link', { name: 'Clinic settings' }).click();
  await page.getByRole('switch', { name: 'Sunday' }).click();
  await page.getByLabel('Monday, opens at').selectOption('11:30');
  await page.getByLabel('Amharic').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  const picture = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#2060d0' } }).png().toBuffer();
  await page.getByLabel('Clinic photo').setInputFiles({ name: 'clinic.png', mimeType: 'image/png', buffer: picture });
  await expect(page.getByText('The photo is updated.')).toBeVisible();
  await page.getByLabel('Clinic photo').setInputFiles({ name: 'clinic.png', mimeType: 'image/png', buffer: Buffer.from('text') });
  await expect(page.getByText('This is not a JPEG, PNG or WebP picture.')).toBeVisible();

  await page.goto('/clinics/cedar-dental-studio');
  await expect(page.getByText('11:30').first()).toBeVisible();
  const photo = page.locator('main img, img').and(page.locator('[src*="clinic-photos"]')).first();
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);

  await page.goto('/admin/auto-replies');
  const rule = page.getByRole('listitem').filter({ has: page.locator('summary', { hasText: 'Цены' }) });
  await rule.locator('summary').click();
  const reply = rule.getByLabel('Reply in English');
  const sharedText = await reply.inputValue();
  await reply.fill('Our prices are at the reception.');
  await rule.getByRole('button', { name: 'Save' }).click();
  await expect(rule.getByText('Changed by the clinic')).toBeVisible();
  await rule.getByRole('button', { name: 'Restore the shared one' }).click();
  await expect(rule.getByText('Changed by the clinic')).toHaveCount(0);
  await expect(reply).toHaveValue(sharedText);
});

test('the journal shows who opened the conversations of a clinic', async ({ page }) => {
  await signIn(page, 'admin@example.com');
  await page.getByRole('button', { name: /Nordau Dental Care/ }).click();
  await expect(page.getByRole('complementary').getByText('Nordau Dental Care')).toBeVisible();
  await page.getByRole('link', { name: 'Journal' }).click();
  const record = page.getByRole('listitem').filter({ hasText: 'Nordau Dental Care' });
  await expect(record).toContainText('admin@example.com');
});
