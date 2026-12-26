'use client';

import { FlaskConical } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { Notice } from '@/ui/Notice';
import { TextField } from '@/ui/TextField';
import { sendTestMessage, type TestMessageError } from '../conversation-actions';

/** Lets you try the auto-replies before WhatsApp is connected. */
export function TestMessageButton() {
  const translate = useTranslations('admin.testMessage');
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<TestMessageError | null>(null);
  const [isPending, startSending] = useTransition();
  const formId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startSending(async () => {
      const sendError = await sendTestMessage({
        phone: String(formData.get('phone')),
        name: String(formData.get('name')),
        text: String(formData.get('text')),
      });
      setError(sendError);
      if (!sendError) setIsOpen(false);
    });
  }

  return (
    <>
      <Button variant="soft" onClick={() => setIsOpen(true)}>
        <FlaskConical className="size-5" aria-hidden="true" />
        {translate('open')}
      </Button>
      {isOpen && (
        <Dialog
          title={translate('title')}
          onClose={() => setIsOpen(false)}
          footer={
            <>
              {error && <Notice tone="error">{translate(`errors.${error}`)}</Notice>}
              <Button type="submit" form={formId} disabled={isPending}>
                {translate('send')}
              </Button>
            </>
          }
        >
          <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="text-muted">{translate('description')}</p>
            <TextField label={translate('name')} name="name" maxLength={80} />
            <TextField label={translate('phone')} name="phone" type="tel" dir="ltr" defaultValue="050-000-0009" required />
            <label className="flex flex-col gap-1.5 font-semibold">
              {translate('text')}
              <textarea
                name="text"
                rows={3}
                required
                maxLength={4096}
                className="rounded-lg border border-field px-3 py-2 font-normal"
              />
            </label>
          </form>
        </Dialog>
      )}
    </>
  );
}
