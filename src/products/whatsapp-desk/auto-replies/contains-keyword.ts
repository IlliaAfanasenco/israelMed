/** Hebrew joins short words such as "the", "to" and "and" to the next word: מחיר → המחיר, במחיר. */
const HEBREW_PREFIXES = '[והבלכמש]{0,3}';

function normalizeText(text: string): string {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim();
}

/** A keyword matches the beginning of a word, so "price" finds "prices" and "цен" finds "цены". */
export function containsKeyword(messageText: string, keywords: string[]): boolean {
  const normalizedMessage = normalizeText(messageText);

  return keywords.some((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) return false;

    const escapedKeyword = normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${HEBREW_PREFIXES}${escapedKeyword}`, 'u').test(normalizedMessage);
  });
}
