import { getTranslations } from 'next-intl/server';
import { brand } from '@/config/brand';
import { SignInForm } from '@/products/whatsapp-desk/authentication/SignInForm';
import { hasStaffAccounts } from '@/products/whatsapp-desk/authentication/staff-repository';
import { LanguageSwitcher } from '@/ui/LanguageSwitcher';
import { Notice } from '@/ui/Notice';
import { ToothPinLogo } from '@/ui/ToothPinLogo';

/** The database is read when the server runs, not when the project is built. */
export const dynamic = 'force-dynamic';

export default async function SignInPage() {
  const translate = await getTranslations('admin.signIn');

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface p-4">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-2xl bg-white p-7 shadow-sm">
        <div className="flex items-center gap-2">
          <ToothPinLogo className="h-9" />
          <h1 className="heading-tight me-auto text-xl font-bold">{brand.whatsappDeskName}</h1>
          <LanguageSwitcher />
        </div>
        <p className="text-muted">{translate('description')}</p>
        {(await hasStaffAccounts()) ? <SignInForm /> : <Notice tone="error">{translate('notConfigured')}</Notice>}
      </div>
    </main>
  );
}
