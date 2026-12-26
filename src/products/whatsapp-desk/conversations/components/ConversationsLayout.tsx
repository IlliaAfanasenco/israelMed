import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { Conversation, ConversationStatus } from '../conversation.types';
import { FilterTabs } from '../../layout/FilterTabs';
import { ConversationList } from './ConversationList';
import { TestMessageButton } from './TestMessageButton';

interface ConversationsLayoutProps {
  conversations: Conversation[];
  statusFilter?: ConversationStatus;
  selectedConversationId?: string;
  canSendTestMessages: boolean;
  /** The open chat. */
  children?: ReactNode;
}

export function ConversationsLayout({
  conversations,
  statusFilter,
  selectedConversationId,
  canSendTestMessages,
  children,
}: ConversationsLayoutProps) {
  const translate = useTranslations('admin');
  const isChatOpen = selectedConversationId !== undefined;

  return (
    <div className="flex min-h-0 flex-1">
      <section
        className={clsx(
          'w-full flex-col border-e border-line lg:flex lg:w-80 lg:shrink-0',
          isChatOpen ? 'hidden' : 'flex',
        )}
      >
        <header className="flex flex-col gap-2 border-b border-line p-3">
          <div className="flex items-center justify-between gap-2">
            <h1 className="heading-tight text-lg font-bold">{translate('navigation.conversations')}</h1>
            {canSendTestMessages && <TestMessageButton />}
          </div>
          <FilterTabs
            path="/admin/conversations"
            currentValue={statusFilter}
            options={[
              { value: undefined, label: translate('conversations.allOpen') },
              { value: 'waitingForOperator', label: translate('conversationStatuses.waitingForOperator') },
              { value: 'withOperator', label: translate('conversationStatuses.withOperator') },
              { value: 'closed', label: translate('conversationStatuses.closed') },
            ]}
          />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ConversationList
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            statusFilter={statusFilter}
          />
        </div>
      </section>
      <section className={clsx('min-w-0 flex-1 flex-col lg:flex', isChatOpen ? 'flex' : 'hidden')}>
        {children ?? <p className="m-auto text-muted">{translate('conversations.chooseOne')}</p>}
      </section>
    </div>
  );
}
