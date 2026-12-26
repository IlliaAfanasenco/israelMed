'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { Button } from '@/ui/Button';
import { moveMessagesToClinic } from '../number-actions';

export function MoveMessagesButton({ phoneNumberId, clinicName }: { phoneNumberId: string; clinicName: string }) {
  const translate = useTranslations('admin.connection');
  const [isPending, startMoving] = useTransition();

  return (
    <Button
      variant="soft"
      disabled={isPending}
      onClick={() => startMoving(async () => void (await moveMessagesToClinic(phoneNumberId)))}
    >
      {translate('moveMessages', { clinic: clinicName })}
    </Button>
  );
}
