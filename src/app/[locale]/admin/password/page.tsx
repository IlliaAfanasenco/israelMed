import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { signOut } from '@/products/whatsapp-desk/authentication/authentication-actions';
import { MINIMUM_PASSWORD_LENGTH } from '@/products/whatsapp-desk/authentication/password-hash';
import { PasswordForm } from '@/products/whatsapp-desk/authentication/PasswordForm';
import { SignInCard } from '@/products/whatsapp-desk/authentication/SignInCard';
import { requireSignedInStaff } from '@/products/whatsapp-desk/authentication/staff-session';
import { Button } from '@/ui/Button';
import { getButtonClasses } from '@/ui/button-styles';

/** The only admin page that opens with a temporary password. */
export default async function PasswordPage() {
  const staff = await requireSignedInStaff();
  const translate = await getTranslations('admin');

  return (
    <SignInCard
      description={translate(staff.mustChangePassword ? 'password.temporaryDescription' : 'password.description')}
    >
      <PasswordForm minimumLength={MINIMUM_PASSWORD_LENGTH} />
      {staff.mustChangePassword ? (
        <form action={signOut} className="flex flex-col">
          <Button type="submit" variant="outline">
            {translate('navigation.signOut')}
          </Button>
        </form>
      ) : (
        <Link href="/admin" className={getButtonClasses('outline')}>
          {translate('password.back')}
        </Link>
      )}
    </SignInCard>
  );
}
