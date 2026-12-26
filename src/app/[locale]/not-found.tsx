import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getButtonClasses } from '@/ui/button-styles';
import { EmptyState } from '@/ui/EmptyState';

export default function NotFoundPage() {
  const translate = useTranslations('notFound');

  return (
    <main className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        title={translate('title')}
        description={translate('description')}
        action={
          <Link href="/" className={getButtonClasses()}>
            {translate('goHome')}
          </Link>
        }
      />
    </main>
  );
}
