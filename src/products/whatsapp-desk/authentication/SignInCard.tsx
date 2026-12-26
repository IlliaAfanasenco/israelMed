import type { ReactNode } from 'react';
import { brand } from '@/config/brand';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { ToothPinLogo } from '@/ui/ToothPinLogo';

/** The frame of the pages shown before the admin panel opens. */
export function SignInCard({ description, children }: { description: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface p-4">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl bg-white p-7 shadow-sm">
        <div className="flex items-center gap-2">
          <ToothPinLogo className="h-9" />
          <h1 className="heading-tight me-auto text-xl font-bold">{brand.whatsappDeskName}</h1>
          <LanguageSwitcher />
        </div>
        <p className="text-muted">{description}</p>
        {children}
      </div>
    </main>
  );
}
