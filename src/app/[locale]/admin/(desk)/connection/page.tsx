import { getTranslations } from 'next-intl/server';
import { requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { getConnectionStatus } from '@/products/whatsapp-desk/connection/connection-status';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { Badge } from '@/ui/Badge';

export default async function ConnectionPage() {
  await requirePlatformAdministrator();
  const translate = await getTranslations('admin');
  const { isConnected, webhookUrl, settings } = getConnectionStatus();

  return (
    <DeskPage
      title={translate('navigation.connection')}
      description={translate(isConnected ? 'connection.connected' : 'connection.simulated')}
    >
      <section className="rounded-xl border border-line p-4">
        <h2 className="font-bold">{translate('connection.webhookUrl')}</h2>
        <code dir="ltr" className="mt-2 block rounded-lg bg-surface p-3 wrap-anywhere">
          {webhookUrl}
        </code>
      </section>
      <section className="overflow-hidden rounded-xl border border-line">
        <h2 className="border-b border-line px-4 py-3 font-bold">{translate('connection.settings')}</h2>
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
