'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';
import { TEMPORARY_PASSWORD_DAYS } from '../temporary-password-days';

export function TemporaryPasswordDialog({ password, onClose }: { password: string; onClose: () => void }) {
  const translate = useTranslations('admin.staff');
  const [isCopied, setIsCopied] = useState(false);
  // Browsers offer the clipboard only on HTTPS and localhost. The text can always be selected by hand
  const canCopy = 'clipboard' in navigator && window.isSecureContext;

  async function copy() {
    await navigator.clipboard.writeText(password);
    setIsCopied(true);
  }

  return (
    <Dialog
      title={translate('temporaryPassword')}
      onClose={onClose}
      footer={
        <>
          {canCopy && (
            <Button variant="soft" onClick={copy}>
              {translate(isCopied ? 'copied' : 'copy')}
            </Button>
          )}
          <Button onClick={onClose}>{translate('passwordSaved')}</Button>
        </>
      }
    >
      <p>{translate('temporaryPasswordHint', { days: TEMPORARY_PASSWORD_DAYS })}</p>
      <code dir="ltr" className="mt-3 block rounded-lg bg-surface p-3 text-center text-lg font-bold select-all">
        {password}
      </code>
    </Dialog>
  );
}
