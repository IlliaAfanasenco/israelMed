import { Clock, Globe, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { Clinic } from '@/core/clinics/clinic.types';
import { weekdays } from '@/core/time/israel-time';
import { ToothIcon } from '@/ui/ToothIcon';

/** Treatments, health funds, languages and opening hours of a clinic. */
export function ClinicFacts({ clinic }: { clinic: Clinic }) {
  const translate = useTranslations();

  return (
    <dl className="divide-y divide-line border-t border-line">
      <Fact icon={<ToothIcon className="size-5" />} title={translate('clinic.treatments')}>
        {clinic.treatments.map((id) => translate(`treatments.${id}`)).join(', ')}
      </Fact>
      <Fact icon={<ShieldCheck className="size-5" aria-hidden="true" />} title={translate('clinic.healthFunds')}>
        {clinic.healthFunds.map((id) => translate(`healthFunds.${id}`)).join(', ')}
      </Fact>
      <Fact icon={<Globe className="size-5" aria-hidden="true" />} title={translate('clinic.languages')}>
        {clinic.languages.map((id) => translate(`spokenLanguages.${id}`)).join(', ')}
      </Fact>
      <Fact icon={<Clock className="size-5" aria-hidden="true" />} title={translate('clinic.openingHours')}>
        <span className="grid max-w-64 grid-cols-2 gap-x-6">
          {weekdays.map((weekday) => {
            const hours = clinic.weeklyHours[weekday];
            return (
              <span key={weekday} className="contents">
                <span>{translate(`weekdays.${weekday}`)}</span>
                <span className="tabular-nums">
                  {hours ? <bdi dir="ltr">{`${hours.opensAt}–${hours.closesAt}`}</bdi> : translate('openingStatus.closed')}
                </span>
              </span>
            );
          })}
        </span>
      </Fact>
    </dl>
  );
}

function Fact({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-2.5">
      {icon}
      <div className="min-w-0 flex-1">
        <dt className="font-semibold">{title}</dt>
        <dd className="text-sm text-muted lg:text-[0.8125rem]">{children}</dd>
      </div>
    </div>
  );
}
