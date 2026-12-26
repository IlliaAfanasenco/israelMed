'use client';

import { useEffect } from 'react';
import { markConversationAsRead } from '../conversation-actions';

/** Resets the unread counter while the operator has the chat open. Shows nothing. */
export function MarkAsRead({ conversationId, unreadCount }: { conversationId: string; unreadCount: number }) {
  useEffect(() => {
    void markConversationAsRead(conversationId);
  }, [conversationId, unreadCount]);

  return null;
}
