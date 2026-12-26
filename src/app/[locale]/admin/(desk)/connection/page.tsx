import { getTranslations } from 'next-intl/server';
import { getClinicsForPlatform } from '@/core/clinics/clinic-repository';
import { requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { ClinicNumbers } from '@/products/whatsapp-desk/connection/components/ClinicNumbers';
import { UnroutedMessages } from '@/products/whatsapp-desk/connection/components/UnroutedMessages';
import { getConnectionStatus } from '@/products/whatsapp-desk/connection/connection-status';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { readAccessToken } from '@/products/whatsapp-desk/messaging/access-token';
import { getNumbersWithClinics } from '@/products/whatsapp-desk/messaging/number-repository';
import {
  deleteExpiredUnroutedMessages,
  getUnroutedMessages,
} from '@/products/whatsapp-desk/webhook/unrouted-messages';
import { Badge } from '@/ui/Badge';

export default async function ConnectionPage() {
  await requirePlatformAdministrator();
  await deleteExpiredUnroutedMessages();
  const translate = await getTranslations('admin');
  const { webhookUrl, settings } = getConnectionStatus();
  const [numbers, clinics, unroutedMessages] = await Promise.all([
    getNumbersWithClinics(),
    getClinicsForPlatform(),
    getUnroutedMessages(),
  ]);
  const clinicIdsWithNumber = new Set(numbers.map(({ clinicId }) => clinicId));

  return (
    <DeskPage title={translate('navigation.connection')} description={translate('connection.description')}>
      <ClinicNumbers
        numbers={numbers.map((number) => ({
          ...number,
          isTokenFilled: readAccessToken(number.accessTokenVariable) !== undefined,
        }))}
        clinicsWithoutNumber={clinics
          .filter(({ id }) => !clinicIdsWithNumber.has(id))
          .map(({ id, name }) => ({ id, name }))}
      />
      <UnroutedMessages
        messages={unroutedMessages}
        clinicNames={new Map(numbers.map(({ phoneNumberId, clinicName }) => [phoneNumberId, clinicName]))}
      />
      <section className="overflow-hidden rounded-xl border border-line">
        <h2 className="border-b border-line px-4 py-3 font-bold">{translate('connection.settings')}</h2>
        <div className="border-b border-line px-4 py-3">
          <p>{translate('connection.webhookUrl')}</p>
          <code dir="ltr" className="mt-1 block rounded-lg bg-surface p-2 wrap-anywhere">
            {webhookUrl}
          </code>
        </div>
        <ul className="divide-y divide-line">
          {settings.map(({ name, isFilled }) => (
            <li key={name} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <code dir="ltr">{name}</code>
              <Badge tone={isFilled ? 'success' : 'warning'}>
                {translate(isFilled ? 'connection.filled' : 'connection.empty')}
              </Badge>
            </li>
          ))}
        </ul>
      </section>
    </DeskPage>
  );
}
