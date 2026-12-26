'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const translate = useTranslations('error');

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-20">
      <EmptyState
        title={translate('title')}
        description={translate('description')}
        action={<Button onClick={reset}>{translate('tryAgain')}</Button>}
      />
    </main>
  );
}
