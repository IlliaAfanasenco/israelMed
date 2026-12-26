import { notFound } from 'next/navigation';
import { requireClinicAccess } from '@/products/whatsapp-desk/authentication/clinic-access';
import { ChatView } from '@/products/whatsapp-desk/conversations/components/ChatView';
import { ConversationsLayout } from '@/products/whatsapp-desk/conversations/components/ConversationsLayout';
import {
  findConversation,
  getConversations,
  getMessages,
} from '@/products/whatsapp-desk/conversations/conversation-repository';
import { recordConversationView } from '@/products/whatsapp-desk/conversations/conversation-view-journal';
import { parseConversationStatus } from '@/products/whatsapp-desk/conversations/parse-conversation-status';
import { isReplyWindowOpen } from '@/products/whatsapp-desk/conversations/reply-window';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';

export default async function ConversationPage({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/conversations/[conversationId]'>) {
  const { staff, clinic } = await requireClinicAccess();
  const { conversationId } = await params;
  const statusFilter = parseConversationStatus((await searchParams).status);
  const conversation = await findConversation({ id: conversationId, clinicId: clinic.id });
  if (!conversation) notFound();

  await recordConversationView(staff, clinic.id, conversation.id);
  const [conversations, messages] = await Promise.all([
    getConversations(clinic.id, statusFilter),
    getMessages(conversation),
  ]);

  return (
    <ConversationsLayout
      conversations={conversations}
      statusFilter={statusFilter}
      selectedConversationId={conversation.id}
      canSendTestMessages={!(await isWhatsAppConnected(clinic.id))}
    >
      <ChatView
        conversation={conversation}
        messages={messages}
        canReply={isReplyWindowOpen(conversation.lastPatientMessageAt, new Date())}
      />
    </ConversationsLayout>
  );
}
