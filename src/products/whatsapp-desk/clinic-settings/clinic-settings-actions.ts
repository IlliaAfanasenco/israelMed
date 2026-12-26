'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { deleteOtherPhotos, savePhoto } from '@/core/clinics/clinic-photo-storage';
import { updateClinic } from '@/core/clinics/clinic-repository';
import { healthFundIds, spokenLanguageIds, treatmentIds } from '@/core/clinics/clinic.types';
import { preparePhoto } from '@/core/clinics/prepare-photo';
import { weekdays } from '@/core/time/israel-time';
import { requireClinicManager, requirePlatformAdministrator } from '../authentication/clinic-access';
import { MAXIMUM_PHOTO_SIZE_IN_BYTES } from './photo-limits';

/** Only half hours: visits start every 30 minutes, and a shifted schedule would let two visits overlap. */
const clockTimeSchema = z.string().regex(/^([01]\d|2[0-3]):(00|30)$/);
const dayHoursSchema = z
  .object({ opensAt: clockTimeSchema, closesAt: clockTimeSchema })
  .refine(({ opensAt, closesAt }) => opensAt < closesAt);

const settingsSchema = z.object({
  weeklyHours: z
    .record(z.enum(weekdays), dayHoursSchema.nullable())
    .refine((weeklyHours) => Object.values(weeklyHours).some(Boolean)),
  treatments: z.array(z.enum(treatmentIds)).min(1),
  healthFunds: z.array(z.enum(healthFundIds)).min(1),
  languages: z.array(z.enum(spokenLanguageIds)).min(1),
});
export type ClinicSettings = z.infer<typeof settingsSchema>;

/** Keeps the order the clinic had: the first treatments are shown on its card. */
function keepOrder<Value>(currentValues: Value[], newValues: Value[]): Value[] {
  return [...new Set([...currentValues.filter((value) => newValues.includes(value)), ...newValues])];
}

export async function saveClinicSettings(clinicId: string, input: ClinicSettings): Promise<boolean> {
  const { clinic } = await requireClinicManager(clinicId);
  const settings = settingsSchema.safeParse(input);
  if (!settings.success) return false;

  const { weeklyHours, treatments, healthFunds, languages } = settings.data;
  await updateClinic(clinic.id, {
    weeklyHours,
    treatments: keepOrder(clinic.treatments, treatments),
    healthFunds: keepOrder(clinic.healthFunds, healthFunds),
    languages: keepOrder(clinic.languages, languages),
  });
  revalidatePath('/', 'layout');
  return true;
}

export type PhotoResult = 'saved' | 'tooLarge' | 'wrongType';

export async function uploadClinicPhoto(clinicId: string, formData: FormData): Promise<PhotoResult> {
  const { clinic } = await requireClinicManager(clinicId);
  const file = formData.get('photo');
  if (!(file instanceof File)) return 'wrongType';
  if (file.size > MAXIMUM_PHOTO_SIZE_IN_BYTES) return 'tooLarge';

  const photo = await preparePhoto(Buffer.from(await file.arrayBuffer()));
  if (!photo) return 'wrongType';

  const photoUrl = await savePhoto(clinic.id, photo);
  await updateClinic(clinic.id, { photoUrl });
  await deleteOtherPhotos(clinic.id, photoUrl);
  revalidatePath('/', 'layout');
  return 'saved';
}

/** An unpublished clinic disappears from the search. Its visits and conversations stay. */
export async function changeClinicPublication(clinicId: string, isPublished: boolean): Promise<void> {
  await requirePlatformAdministrator();
  await updateClinic(z.string().parse(clinicId), { isPublished: z.boolean().parse(isPublished) });
  revalidatePath('/', 'layout');
}
