import { getTranslations } from 'next-intl/server';
import { countAppointmentsByStatus } from '@/core/appointments/appointment-repository';
import { requireClinicAccess } from '@/products/whatsapp-desk/authentication/clinic-access';
import { ConversationList } from '@/products/whatsapp-desk/conversations/components/ConversationList';
import {
  countConversationsByStatus,
  getConversations,
} from '@/products/whatsapp-desk/conversations/conversation-repository';
import { recordConversationView } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { DeskPage } from '@/products/whatsapp-desk/layout/DeskPage';
import { StatTile } from '@/products/whatsapp-desk/overview/StatTile';

export default async function OverviewPage() {
  const { staff, clinic } = await requireClinicAccess();
  await recordConversationView(staff, clinic.id, null);
  const translate = await getTranslations('admin');
  const [waitingCount, operatorCount, automaticCount, newAppointmentCount, waitingConversations] = await Promise.all([
    countConversationsByStatus(clinic.id, 'waitingForOperator'),
    countConversationsByStatus(clinic.id, 'withOperator'),
    countConversationsByStatus(clinic.id, 'automatic'),
    countAppointmentsByStatus(clinic.id, 'new'),
    getConversations(clinic.id, 'waitingForOperator'),
  ]);

  return (
    <DeskPage title={translate('navigation.overview')}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label={translate('conversationStatuses.waitingForOperator')}
          value={waitingCount}
          href="/admin/conversations?status=waitingForOperator"
        />
        <StatTile
          label={translate('conversationStatuses.withOperator')}
          value={operatorCount}
          href="/admin/conversations?status=withOperator"
        />
        <StatTile
          label={translate('conversationStatuses.automatic')}
          value={automaticCount}
          href="/admin/conversations?status=automatic"
        />
        <StatTile
          label={translate('overview.newAppointments')}
          value={newAppointmentCount}
          href="/admin/appointments?status=new"
        />
      </div>
      <section className="overflow-hidden rounded-xl border border-line">
        <h2 className="border-b border-line px-4 py-3 text-lg font-bold">{translate('overview.waitingTitle')}</h2>
        <ConversationList conversations={waitingConversations} />
      </section>
    </DeskPage>
  );
}
