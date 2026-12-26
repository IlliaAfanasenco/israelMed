import { vi } from 'vitest';

/** The cookies and the IP address of the browser that "sends" the request. */
export const fakeRequest = { cookies: new Map<string, string>(), ipAddress: '203.0.113.1' };

export class RedirectError extends Error {}

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = fakeRequest.cookies.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: (name: string, value: string) => fakeRequest.cookies.set(name, value),
    delete: (name: string) => fakeRequest.cookies.delete(name),
  }),
  headers: async () => new Headers({ 'x-forwarded-for': `198.51.100.7, ${fakeRequest.ipAddress}` }),
}));
vi.mock('next/cache', () => ({ revalidatePath: () => undefined }));
vi.mock('next-intl/server', () => ({ getLocale: async () => 'en' }));
vi.mock('@/i18n/navigation', () => ({
  redirect: ({ href }: { href: string }) => {
    throw new RedirectError(href);
  },
}));
