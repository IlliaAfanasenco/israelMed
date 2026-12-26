import clsx from 'clsx';
import { useFormatter, useTranslations } from 'next-intl';
import type { Message } from '../conversation.types';

export function MessageBubble({ message }: { message: Message }) {
  const translate = useTranslations('admin');
  const format = useFormatter();
  const isFromPatient = message.author === 'patient';

  return (
    <li className={clsx('flex max-w-[30rem] flex-col gap-0.5', isFromPatient ? 'self-start' : 'items-end self-end')}>
      <p
        dir="auto"
        className={clsx(
          'rounded-xl px-3 py-2 wrap-anywhere whitespace-pre-line',
          isFromPatient ? 'rounded-ss-sm bg-white' : 'rounded-se-sm bg-chat',
        )}
      >
        {message.text}
      </p>
      <p className="px-1 text-xs text-muted">
        {translate(`messageAuthors.${message.author}`)} ·{' '}
        <time dateTime={message.createdAt.toISOString()}>
          {format.dateTime(message.createdAt, { hour: '2-digit', minute: '2-digit' })}
        </time>
        {!isFromPatient && (
          <span className={clsx(message.deliveryStatus === 'failed' && 'font-semibold text-danger')}>
            {' · '}
            {translate(`deliveryStatuses.${message.deliveryStatus}`)}
          </span>
        )}
      </p>
      {message.failureReason && <p className="px-1 text-sm text-danger">{message.failureReason}</p>}
    </li>
  );
}
