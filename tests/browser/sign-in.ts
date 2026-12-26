import { expect, type Page } from '@playwright/test';

export async function signIn(page: Page, email: string, password = 'browser-tests-password') {
  await page.goto('/admin/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/sign-in/);
}
