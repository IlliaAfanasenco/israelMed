import { notFound } from 'next/navigation';
import { requireAdministrator } from '@/products/whatsapp-desk/authentication/administrator-session';
import { ChatView } from '@/products/whatsapp-desk/conversations/components/ChatView';
import { ConversationsLayout } from '@/products/whatsapp-desk/conversations/components/ConversationsLayout';
import {
  findConversation,
  getConversations,
  getMessages,
} from '@/products/whatsapp-desk/conversations/conversation-repository';
import { parseConversationStatus } from '@/products/whatsapp-desk/conversations/parse-conversation-status';
import { isReplyWindowOpen } from '@/products/whatsapp-desk/conversations/reply-window';
import { isWhatsAppConnected } from '@/products/whatsapp-desk/messaging/get-whatsapp-messenger';

export default async function ConversationPage({
  params,
  searchParams,
}: PageProps<'/[locale]/admin/conversations/[conversationId]'>) {
  await requireAdministrator();
  const { conversationId } = await params;
  const statusFilter = parseConversationStatus((await searchParams).status);
  const [conversation, conversations, messages] = await Promise.all([
    findConversation(conversationId),
    getConversations(statusFilter),
    getMessages(conversationId),
  ]);
  if (!conversation) notFound();

  return (
    <ConversationsLayout
      conversations={conversations}
      statusFilter={statusFilter}
      selectedConversationId={conversation.id}
      canSendTestMessages={!isWhatsAppConnected()}
    >
      <ChatView
        conversation={conversation}
        messages={messages}
        canReply={isReplyWindowOpen(conversation.lastPatientMessageAt, new Date())}
      />
    </ConversationsLayout>
  );
}
