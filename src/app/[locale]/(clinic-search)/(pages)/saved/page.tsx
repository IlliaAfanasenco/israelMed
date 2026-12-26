import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getPublishedClinics } from '@/core/clinics/clinic-repository';
import { PageContainer } from '@/products/clinic-search/layout/PageContainer';
import { SavedClinics } from '@/products/clinic-search/saved/SavedClinics';

export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations('saved');
  return { title: translate('title') };
}

export default async function SavedPage() {
  const translate = await getTranslations('saved');

  return (
    <PageContainer title={translate('title')} description={translate('description')}>
      <SavedClinics clinics={await getPublishedClinics()} loadedAt={new Date()} />
    </PageContainer>
  );
}
