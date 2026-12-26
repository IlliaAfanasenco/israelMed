import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPublishedClinics } from '@/core/clinics/clinic-repository';
import { ComparisonTable } from '@/products/clinic-search/comparison/ComparisonTable';
import { PageContainer } from '@/products/clinic-search/layout/PageContainer';

export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations('comparison');
  return { title: translate('title') };
}

export default async function ComparePage() {
  const translate = await getTranslations('comparison');

  return (
    <PageContainer title={translate('title')} description={translate('description')}>
      <ComparisonTable clinics={await getPublishedClinics()} loadedAt={new Date()} />
    </PageContainer>
  );
}
