import { getTranslations } from 'next-intl/server';
import { SignInCard } from '@/products/whatsapp-desk/authentication/SignInCard';
import { SignInForm } from '@/products/whatsapp-desk/authentication/SignInForm';
import { hasStaffAccounts } from '@/products/whatsapp-desk/authentication/staff-repository';
import { Notice } from '@/ui/Notice';

/** The database is read when the server runs, not when the project is built. */
export const dynamic = 'force-dynamic';

export default async function SignInPage() {
  const translate = await getTranslations('admin.signIn');

  return (
    <SignInCard description={translate('description')}>
      {(await hasStaffAccounts()) ? <SignInForm /> : <Notice tone="error">{translate('notConfigured')}</Notice>}
    </SignInCard>
  );
}
