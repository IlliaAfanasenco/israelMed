import clsx from 'clsx';
import { useFormatter, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Conversation, ConversationStatus } from '../conversation.types';
import { getPatientLabel } from '../patient-label';
import { ConversationStatusBadge } from './ConversationStatusBadge';

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversationId?: string;
  statusFilter?: ConversationStatus;
}

export function ConversationList({ conversations, selectedConversationId, statusFilter }: ConversationListProps) {
  const translate = useTranslations('admin.conversations');
  const format = useFormatter();

  if (conversations.length === 0) return <p className="p-5 text-muted">{translate('empty')}</p>;

  return (
    <ul className="divide-y divide-line">
      {conversations.map((conversation) => (
        <li key={conversation.id}>
          <Link
            href={{
              pathname: `/admin/conversations/${conversation.id}`,
              query: statusFilter ? { status: statusFilter } : undefined,
            }}
            aria-current={conversation.id === selectedConversationId ? 'page' : undefined}
            className={clsx(
              'flex flex-col gap-0.5 px-3 py-2.5',
              conversation.id === selectedConversationId ? 'bg-brand-soft' : 'hover:bg-surface',
            )}
          >
            <span className="flex items-baseline gap-2">
              <strong className="min-w-0 flex-1 truncate">
                <bdi>{getPatientLabel(conversation)}</bdi>
              </strong>
              <time dateTime={conversation.lastMessageAt.toISOString()} className="shrink-0 text-xs text-muted">
                {format.dateTime(conversation.lastMessageAt, {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </time>
            </span>
            <span dir="auto" className="truncate text-sm text-muted lg:text-[0.8125rem]">
              {conversation.lastMessageText}
            </span>
            <span className="flex items-center justify-between">
              <ConversationStatusBadge status={conversation.status} />
              {conversation.unreadCount > 0 && (
                <span
                  aria-label={translate('unread', { count: conversation.unreadCount })}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white"
                >
                  {conversation.unreadCount}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
