import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const findFiles = (folder: string, ending: string) =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith(ending))
    .map((file) => `${folder}/${file}`);

const check = /await (requireClinicAccess|requireClinicManager|requireStaffManager|requireSignedInStaff|requirePlatformAdministrator)\(/;

/** Fails when somebody adds an admin page or action and forgets the check. */
describe('rights are checked on the server', () => {
  it.each(findFiles('src/app/[locale]/admin/(desk)', 'page.tsx'))('by the page %s', (file) => {
    const [, body = ''] = readFileSync(file, 'utf8').split('export default async function');
    expect(body.split(/\) \{\n/)[1]?.split('\n')[0]).toMatch(check);
  });

  const actionFiles = findFiles('src/products/whatsapp-desk', '-actions.ts').filter(
    (file) => !file.endsWith('authentication-actions.ts'),
  );
  it.each(actionFiles)('by every action in %s', (file) => {
    const actions = readFileSync(file, 'utf8').split('export async function ').slice(1);
    expect(actions.length).toBeGreaterThan(0);
    for (const action of actions) {
      const firstStatement = action.slice(action.search(/> \{\n/) + 4).split('\n')[0];
      expect(firstStatement, action.split('(')[0]).toMatch(check);
    }
  });
});
