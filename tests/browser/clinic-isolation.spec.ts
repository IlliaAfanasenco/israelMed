import { expect, test } from '@playwright/test';
import { signIn } from './sign-in';

/** The demo conversations and the demo request belong to Palm Dental Center. */
const foreignClinicId = 'palm-dental-center';

test('an operator cannot open the conversations and requests of another clinic', async ({ browser, baseURL }) => {
  const administratorPage = await (await browser.newContext({ baseURL })).newPage();
  await signIn(administratorPage, 'admin@example.com');
  await expect(administratorPage).toHaveURL(/admin\/clinics/);
  await administratorPage.getByRole('button', { name: /Palm Dental Center/ }).click();
  await administratorPage.getByRole('link', { name: /Conversations/ }).click();
  await administratorPage.getByRole('link', { name: /David \(demo\)/ }).click();
  await expect(administratorPage).toHaveURL(/conversations\/[\w-]{36}/);
  await expect(administratorPage.getByText('Hi, do you work with Maccabi?').last()).toBeVisible();
  const foreignChatUrl = administratorPage.url();

  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await signIn(page, 'cedar@example.com');
  await expect(page.getByRole('complementary').getByText('Cedar Dental Studio')).toBeVisible();
  await context.addCookies([{ name: 'desk_clinic', value: foreignClinicId, url: baseURL! }]);

  for (const path of ['/admin', '/admin/conversations', '/admin/appointments']) {
    await page.goto(path);
    await expect(page.getByRole('complementary').getByText('Cedar Dental Studio')).toBeVisible();
    // The whole answer of the server, not only the visible part
    const html = await (await page.request.get(path)).text();
    expect(html).not.toContain('(demo)');
    expect(html).not.toContain('Maccabi?');
  }

  const closedPaths = [
    foreignChatUrl,
    '/admin/clinics',
    '/admin/auto-replies',
    '/admin/shared-auto-replies',
    '/admin/connection',
    '/admin/clinic',
    '/admin/staff',
    '/admin/journal',
  ];
  for (const path of closedPaths) {
    const response = await page.request.get(path);
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain('Maccabi?');
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  }
});
