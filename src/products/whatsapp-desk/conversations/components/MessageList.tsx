'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { Message } from '../conversation.types';
import { MessageBubble } from './MessageBubble';

export function MessageList({ messages }: { messages: Message[] }) {
  const translate = useTranslations('admin.conversations');
  const listRef = useRef<HTMLDivElement>(null);
  const lastMessageId = messages.at(-1)?.id;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [lastMessageId]);

  return (
    <div ref={listRef} role="log" aria-label={translate('messages')} className="min-h-0 flex-1 overflow-y-auto bg-surface p-4">
      <ul className="flex flex-col gap-2.5">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </ul>
    </div>
  );
}
