import { requireStaff } from '@/products/whatsapp-desk/authentication/staff-session';
import { ConversationsLayout } from '@/products/whatsapp-desk/conversations/components/ConversationsLayout';
import { getConversations } from '@/products/whatsapp-desk/conversations/conversation-repository';
import { parseConversationStatus } from '@/products/whatsapp-desk/conversations/parse-conversation-status';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';

export default async function ConversationsPage({ searchParams }: PageProps<'/[locale]/admin/conversations'>) {
  await requireStaff();
  const statusFilter = parseConversationStatus((await searchParams).status);

  return (
    <ConversationsLayout
      conversations={await getConversations(statusFilter)}
      statusFilter={statusFilter}
      canSendTestMessages={!isWhatsAppConnected()}
    />
  );
}
