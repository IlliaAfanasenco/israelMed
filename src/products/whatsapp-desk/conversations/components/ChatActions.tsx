'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { Button } from '@/ui/Button';
import type { ConversationStatus } from '../conversation.types';
import { changeConversationStatus } from '../conversation-actions';

interface ChatActionsProps {
  conversationId: string;
  status: ConversationStatus;
}

export function ChatActions({ conversationId, status }: ChatActionsProps) {
  const translate = useTranslations('admin.conversations');
  const [isPending, startChanging] = useTransition();

  function changeStatus(newStatus: 'automatic' | 'withOperator' | 'closed') {
    startChanging(() => changeConversationStatus(conversationId, newStatus));
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== 'withOperator' && (
        <Button disabled={isPending} onClick={() => changeStatus('withOperator')}>
          {translate('takeOver')}
        </Button>
      )}
      {status !== 'automatic' && (
        <Button variant="soft" disabled={isPending} onClick={() => changeStatus('automatic')}>
          {translate('returnToAssistant')}
        </Button>
      )}
      {status !== 'closed' && (
        <Button variant="outline" disabled={isPending} onClick={() => changeStatus('closed')}>
          {translate('close')}
        </Button>
      )}
    </div>
  );
}
