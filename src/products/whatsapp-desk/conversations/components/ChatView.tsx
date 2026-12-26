import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Conversation, Message } from '../conversation.types';
import { getPatientContact, getPatientLabel } from '../patient-label';
import { ChatActions } from './ChatActions';
import { ConversationStatusBadge } from './ConversationStatusBadge';
import { MarkAsRead } from './MarkAsRead';
import { MessageList } from './MessageList';
import { ReplyForm } from './ReplyForm';

interface ChatViewProps {
  conversation: Conversation;
  messages: Message[];
  canReply: boolean;
}

export function ChatView({ conversation, messages, canReply }: ChatViewProps) {
  const translate = useTranslations('admin.conversations');

  return (
    <>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-2">
        <Link
          href="/admin/conversations"
          aria-label={translate('backToList')}
          className="flex size-11 items-center justify-center rounded-lg hover:bg-surface lg:hidden"
        >
          <ArrowLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
        </Link>
        <div className="me-auto min-w-0">
          <h2 className="truncate text-base font-bold">
            <bdi>{getPatientLabel(conversation)}</bdi>
          </h2>
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <bdi dir="ltr">{getPatientContact(conversation)}</bdi>
            <ConversationStatusBadge status={conversation.status} />
          </p>
        </div>
        <ChatActions conversationId={conversation.id} status={conversation.status} />
      </header>
      <MessageList messages={messages} />
      <ReplyForm key={conversation.id} conversationId={conversation.id} canReply={canReply} />
      {conversation.unreadCount > 0 && (
        <MarkAsRead conversationId={conversation.id} unreadCount={conversation.unreadCount} />
      )}
    </>
  );
}
