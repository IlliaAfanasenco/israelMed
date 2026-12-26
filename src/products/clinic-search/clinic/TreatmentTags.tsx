import { useTranslations } from 'next-intl';
import type { TreatmentId } from '@/core/clinics/clinic.types';

const VISIBLE_TAG_COUNT = 2;

export function TreatmentTags({ treatments }: { treatments: TreatmentId[] }) {
  const translate = useTranslations();
  const hiddenTreatments = treatments.slice(VISIBLE_TAG_COUNT);

  return (
    <ul className="flex flex-wrap gap-1.5 text-sm lg:text-xs">
      {treatments.slice(0, VISIBLE_TAG_COUNT).map((treatmentId) => (
        <li key={treatmentId} className="rounded-md bg-surface px-2 py-0.5">
          {translate(`treatments.${treatmentId}`)}
        </li>
      ))}
      {hiddenTreatments.length > 0 && (
        <li className="rounded-md bg-surface px-2 py-0.5">
          <span dir="ltr" aria-hidden="true">
            +{hiddenTreatments.length}
          </span>
          <span className="sr-only">
            {hiddenTreatments.map((treatmentId) => translate(`treatments.${treatmentId}`)).join(', ')}
          </span>
        </li>
      )}
    </ul>
  );
}
