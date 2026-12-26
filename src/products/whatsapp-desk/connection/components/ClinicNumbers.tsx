import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/ui/Badge';
import type { WhatsAppNumberFields } from '../../messaging/number-repository';
import { NumberForm } from './NumberForm';

interface ClinicNumbersProps {
  numbers: (WhatsAppNumberFields & { clinicId: string; clinicName: string; isTokenFilled: boolean })[];
  clinicsWithoutNumber: { id: string; name: string }[];
}

export function ClinicNumbers({ numbers, clinicsWithoutNumber }: ClinicNumbersProps) {
  const translate = useTranslations('admin.connection');

  return (
    <section className="overflow-hidden rounded-xl border border-line">
      <h2 className="border-b border-line px-4 py-3 font-bold">{translate('numbers')}</h2>
      {numbers.map(({ clinicId, clinicName, isTokenFilled, ...number }) => (
        <details key={clinicId} className="group border-b border-line">
          <summary className="flex min-h-11 list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
            <strong>
              <bdi>{clinicName}</bdi>
            </strong>
            <bdi dir="ltr" className="me-auto text-muted">
              {number.displayPhone}
            </bdi>
            <Badge tone={isTokenFilled ? 'success' : 'warning'}>
              {translate(isTokenFilled ? 'connected' : 'simulated')}
            </Badge>
            <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-line p-4">
            <NumberForm clinics={[{ id: clinicId, name: clinicName }]} number={number} />
          </div>
        </details>
      ))}
      {clinicsWithoutNumber.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 list-none items-center justify-between px-4 py-2 font-semibold text-brand">
            {translate('addNumber')}
            <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-line p-4">
            {/* A new form after each saved number */}
            <NumberForm key={numbers.length} clinics={clinicsWithoutNumber} />
          </div>
        </details>
      )}
    </section>
  );
}
