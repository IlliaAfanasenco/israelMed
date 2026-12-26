import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PageContainer } from '@/products/clinic-search/layout/PageContainer';
import { getButtonClasses } from '@/ui/button-styles';
import { Notice } from '@/ui/Notice';

const steps = ['search', 'compare', 'request', 'confirm'] as const;

export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations('howItWorks');
  return { title: translate('title') };
}

export default async function HowItWorksPage() {
  const translate = await getTranslations();

  return (
    <PageContainer title={translate('howItWorks.title')}>
      <ol className="max-w-3xl divide-y divide-line border-y border-line">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-5 py-6">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
              {index + 1}
            </span>
            <div>
              <h2 className="text-lg font-bold">{translate(`howItWorks.steps.${step}.title`)}</h2>
              <p className="mt-1 text-muted">{translate(`howItWorks.steps.${step}.description`)}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href="/" className={getButtonClasses('primary', 'my-6')}>
        {translate('saved.findClinics')}
      </Link>
      <Notice>{translate('common.demoClinics')}</Notice>
    </PageContainer>
  );
}
