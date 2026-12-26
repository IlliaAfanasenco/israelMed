import { MapPin, Star } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import type { ClinicSearchResult } from '../filters/search-clinics';

/** "★ 4.9 (128) • 0.8 km" */
export function RatingAndDistance({ result }: { result: ClinicSearchResult }) {
  const translate = useTranslations('clinic');
  const format = useFormatter();
  const { clinic, distanceInKm } = result;

  return (
    <p className="flex flex-wrap items-center gap-x-1.5">
      <Star className="size-[1.1em] fill-star text-star" aria-hidden="true" />
      <span className="sr-only">{translate('rating')}</span>
      <strong>{clinic.rating.toFixed(1)}</strong>
      <span>({clinic.reviewCount})</span>
      <span aria-hidden="true">•</span>
      <span>{translate('distance', { distance: format.number(distanceInKm, { maximumFractionDigits: 1 }) })}</span>
    </p>
  );
}

export function ClinicAddress({ result }: { result: ClinicSearchResult }) {
  const locale = useLocale();

  return (
    <p className="flex items-start gap-1.5">
      <MapPin className="mt-[0.2em] size-[1.1em] shrink-0" aria-hidden="true" />
      {result.clinic.address[locale]}
    </p>
  );
}
