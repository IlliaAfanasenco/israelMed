import 'server-only';
import { environment } from '@/config/environment';
import { getLocalizedPath, type Locale } from '@/i18n/routing';

/** Replaces {searchLink} and {visitsLink} with addresses in the patient's language. */
export function fillReplyPlaceholders(replyText: string, locale: Locale): string {
  const getLink = (path: string) => new URL(getLocalizedPath(path, locale), environment.SITE_URL).toString();
  return replyText.replaceAll('{searchLink}', getLink('/')).replaceAll('{visitsLink}', getLink('/visits'));
}
