import 'server-only';
import { environment } from '@/config/environment';
import type { WeeklyHours } from '@/core/clinics/clinic.types';
import { formatWeeklyHours } from '@/core/clinics/format-weekly-hours';
import { getLocalizedPath, type Locale } from '@/i18n/routing';

/** Replaces {searchLink}, {visitsLink} and {workingHours} with values in the patient's language. */
export function fillReplyPlaceholders(replyText: string, locale: Locale, weeklyHours: WeeklyHours): string {
  const getLink = (path: string) => new URL(getLocalizedPath(path, locale), environment.SITE_URL).toString();
  return replyText
    .replaceAll('{searchLink}', getLink('/'))
    .replaceAll('{visitsLink}', getLink('/visits'))
    .replaceAll('{workingHours}', formatWeeklyHours(weeklyHours, locale));
}
