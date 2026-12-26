import { getFormatter, getTranslations } from 'next-intl/server';
import { requirePlatformAdministrator } from '@/products/whatsapp-desk/authentication/clinic-access';
import { getConversationViews } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';

export default async function JournalPage() {
  await requirePlatformAdministrator();
  const translate = await getTranslations('admin');
  const format = await getFormatter();
  const views = await getConversationViews();

  return (
    <DeskPage title={translate('navigation.journal')} description={translate('journal.description')}>
      {views.length === 0 ? (
        <p className="text-muted">{translate('journal.empty')}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {views.map((view) => (
            <li key={view.id} className="grid gap-x-4 px-4 py-2 lg:grid-cols-[10rem_1fr_1fr_8rem]">
              <time dateTime={view.createdAt.toISOString()} className="text-muted">
                {format.dateTime(view.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
              <span className="wrap-anywhere">
                <bdi className="font-semibold">{view.staffName}</bdi>{' '}
                <bdi dir="ltr" className="text-muted">
                  {view.staffEmail}
                </bdi>
              </span>
              <span>
                <bdi>{view.clinicName}</bdi>
              </span>
              <span className="text-muted">{translate(view.conversationId ? 'journal.chat' : 'journal.list')}</span>
            </li>
          ))}
        </ul>
      )}
    </DeskPage>
  );
}
