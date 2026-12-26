'use client';

import { SendHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { Button } from '@/ui/Button';
import { Notice } from '@/ui/Notice';
import { sendOperatorReply, type OperatorReplyError } from '../conversation-actions';

interface ReplyFormProps {
  conversationId: string;
  canReply: boolean;
}

export function ReplyForm({ conversationId, canReply }: ReplyFormProps) {
  const translate = useTranslations('admin.conversations');
  const [text, setText] = useState('');
  const [error, setError] = useState<OperatorReplyError | null>(null);
  const [isPending, startSending] = useTransition();

  if (!canReply) {
    return <Notice className="border-t border-line p-4">{translate('replyErrors.windowClosed')}</Notice>;
  }

  function send() {
    if (!text.trim() || isPending) return;
    startSending(async () => {
      const sendError = await sendOperatorReply(conversationId, text);
      setError(sendError);
      if (!sendError) setText('');
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="flex flex-col gap-2 border-t border-line p-3"
    >
      {error && <Notice tone="error">{translate(`replyErrors.${error}`)}</Notice>}
      <div className="flex items-end gap-2">
        <textarea
          dir="auto"
          rows={2}
          value={text}
          maxLength={4096}
          aria-label={translate('replyPlaceholder')}
          placeholder={translate('replyPlaceholder')}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          className="min-w-0 flex-1 resize-none rounded-lg border border-field px-3 py-2 placeholder:text-muted"
        />
        <Button type="submit" disabled={isPending || !text.trim()}>
          <SendHorizontal className="size-5 rtl:rotate-180" aria-hidden="true" />
          {translate('send')}
        </Button>
      </div>
    </form>
  );
}
