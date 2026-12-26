import { requireClinicAccess } from '@/products/whatsapp-desk/authentication/clinic-access';
import { ConversationsLayout } from '@/products/whatsapp-desk/conversations/components/ConversationsLayout';
import { getConversations } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { recordConversationView } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { parseConversationStatus } from '@/products/whatsapp-desk/conversations/parse-conversation-status';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';

export default async function ConversationsPage({ searchParams }: PageProps<'/[locale]/admin/conversations'>) {
  const { staff, clinic } = await requireClinicAccess();
  const statusFilter = parseConversationStatus((await searchParams).status);
  await recordConversationView(staff, clinic.id, null);

  return (
    <ConversationsLayout
      conversations={await getConversations(clinic.id, statusFilter)}
      statusFilter={statusFilter}
      canSendTestMessages={!(await isWhatsAppConnected(clinic.id))}
    />
  );
}
