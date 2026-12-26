import clsx from 'clsx';
import { Check, Minus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Clinic } from '@/core/clinics/clinic.types';
import { hasDifference, type ComparisonRow } from './comparison-rows';

interface ComparisonSectionProps {
  title: string;
  clinics: Clinic[];
  rows: ComparisonRow[];
}

/** A group of rows. The rows where the clinics differ are highlighted. */
export function ComparisonSection({ title, clinics, rows }: ComparisonSectionProps) {
  const translate = useTranslations('comparison');
  if (rows.length === 0) return null;

  return (
    <tbody>
      <tr className="bg-surface">
        <th scope="colgroup" colSpan={clinics.length + 1} className="px-4 py-1.5 text-start font-bold">
          <span className="sticky start-4">{title}</span>
        </th>
      </tr>
      {rows.map((row) => {
        const isDifferent = hasDifference(row, clinics);
        return (
          <tr key={row.id} className={clsx('border-t border-line', isDifferent ? 'bg-brand-faint' : 'bg-white text-muted')}>
            <th
              scope="row"
              className={clsx(
                'sticky start-0 border-s-3 bg-inherit px-3 py-1.5 text-start',
                isDifferent ? 'border-s-brand font-semibold' : 'border-s-transparent font-normal',
              )}
            >
              {row.label}
              {isDifferent && <span className="sr-only"> ({translate('different')})</span>}
            </th>
            {clinics.map((clinic) => (
              <td key={clinic.id} className="px-4 py-1.5">
                {row.isOffered(clinic) ? (
                  <Check className="size-4.5 text-success" role="img" aria-label={translate('yes')} />
                ) : (
                  <Minus className={clsx('size-4.5', isDifferent ? 'text-muted' : 'text-field')} role="img" aria-label={translate('no')} />
                )}
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}
