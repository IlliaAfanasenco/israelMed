'use server';

import { getLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { redirect } from '@/i18n/navigation';
import { rememberChosenClinic, requirePlatformAdministrator } from '../authentication/clinic-access';

export async function chooseClinic(formData: FormData): Promise<void> {
  await requirePlatformAdministrator();
  const [clinic] = await getClinicsByIds([String(formData.get('clinicId'))]);
  if (!clinic) notFound();

  await rememberChosenClinic(clinic.id);
  redirect({ href: '/admin', locale: await getLocale() });
}
