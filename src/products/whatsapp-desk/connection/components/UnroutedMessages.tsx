import { useFormatter, useTranslations } from 'next-intl';
import { formatPhoneNumber } from '@/core/phone/phone-number';
import type { getUnroutedMessages } from '../../webhook/unrouted-messages';
import { MoveMessagesButton } from './MoveMessagesButton';

interface UnroutedMessagesProps {
  messages: Awaited<ReturnType<typeof getUnroutedMessages>>;
  /** Names of the clinics by the identifier of their number. */
  clinicNames: Map<string, string>;
}

export function UnroutedMessages({ messages, clinicNames }: UnroutedMessagesProps) {
  const translate = useTranslations('admin.connection');
  const format = useFormatter();
  const phoneNumberIds = [...new Set(messages.map(({ phoneNumberId }) => phoneNumberId))];

  return (
    <section className="overflow-hidden rounded-xl border border-line">
      <header className="border-b border-line px-4 py-3">
        <h2 className="font-bold">{translate('unrouted')}</h2>
        <p className="text-sm text-muted">{translate('unroutedDescription')}</p>
      </header>
      {messages.length === 0 && <p className="px-4 py-3 text-muted">{translate('unroutedEmpty')}</p>}
      {phoneNumberIds.map((phoneNumberId) => {
        const clinicName = clinicNames.get(phoneNumberId);
        return (
          <div key={phoneNumberId} className="border-b border-line last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-surface px-4 py-2">
              <span>
                {translate('phoneNumberId')}: <code dir="ltr">{phoneNumberId}</code>
              </span>
              {clinicName ? (
                <MoveMessagesButton phoneNumberId={phoneNumberId} clinicName={clinicName} />
              ) : (
                <span className="text-sm text-muted">{translate('assignFirst')}</span>
              )}
            </div>
            <ul className="divide-y divide-line">
              {messages
                .filter((message) => message.phoneNumberId === phoneNumberId)
                .map((message) => (
                  <li key={message.id} className="px-4 py-2">
                    <p className="flex flex-wrap gap-x-2 text-sm text-muted">
                      <bdi>{message.senderName}</bdi>
                      {message.patientPhone && <bdi dir="ltr">{formatPhoneNumber(message.patientPhone)}</bdi>}
                      <time dateTime={message.sentAt.toISOString()} className="ms-auto">
                        {format.dateTime(message.sentAt, { dateStyle: 'medium', timeStyle: 'short' })}
                      </time>
                    </p>
                    <p dir="auto" className="wrap-anywhere whitespace-pre-line">
                      {message.text}
                    </p>
                  </li>
                ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
