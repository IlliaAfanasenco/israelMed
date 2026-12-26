import { describe, expect, it } from 'vitest';
import english from '@/messages/en.json';
import hebrew from '@/messages/he.json';
import russian from '@/messages/ru.json';

function getKeys(messages: object, prefix = ''): string[] {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object' ? getKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
}

describe('translations', () => {
  it.each([
    ['Russian', russian],
    ['Hebrew', hebrew],
  ])('%s has the same keys as English', (_language, messages) => {
    expect(getKeys(messages)).toEqual(getKeys(english));
  });
});
