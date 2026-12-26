import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { findPublishedClinic } from '@/core/clinics/clinic-repository';
import { Link } from '@/i18n/navigation';
import { ClinicPageContent } from '@/products/clinic-search/clinic/ClinicPageContent';
import { PageContainer } from '@/products/clinic-search/layout/PageContainer';

type ClinicPageProps = PageProps<'/[locale]/clinics/[clinicId]'>;

export async function generateMetadata({ params }: ClinicPageProps): Promise<Metadata> {
  const clinic = await findPublishedClinic((await params).clinicId);
  return { title: clinic?.name };
}

export default async function ClinicPage({ params }: ClinicPageProps) {
  const clinic = await findPublishedClinic((await params).clinicId);
  if (!clinic) notFound();
  const translate = await getTranslations('clinic');

  return (
    <PageContainer>
      <Link href={{ pathname: '/', query: { city: clinic.cityId } }} className="mb-5 inline-block font-semibold text-brand">
        {translate('backToSearch')}
      </Link>
      <ClinicPageContent clinic={clinic} loadedAt={new Date()} />
    </PageContainer>
  );
}
