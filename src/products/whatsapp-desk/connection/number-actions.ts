'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getClinicsByIds } from '@/core/clinics/clinic-repository';
import { requirePlatformAdministrator } from '../authentication/clinic-access';
import { ACCESS_TOKEN_VARIABLE_PATTERN } from '../messaging/access-token';
import { assignNumber, removeNumber } from '../messaging/number-repository';
import { transferUnroutedMessages } from '../webhook/unrouted-messages';

const numberSchema = z.object({
  clinicId: z.string(),
  phoneNumberId: z.string().trim().regex(/^\d{5,30}$/),
  displayPhone: z.string().trim().regex(/^\+?[\d\s()-]{6,25}$/),
  accessTokenVariable: z.string().trim().regex(ACCESS_TOKEN_VARIABLE_PATTERN),
});

export type SaveNumberResult = 'saved' | 'invalidData' | 'numberTaken';

export async function saveClinicNumber(input: z.input<typeof numberSchema>): Promise<SaveNumberResult> {
  await requirePlatformAdministrator();
  const number = numberSchema.safeParse(input);
  if (!number.success) return 'invalidData';

  const { clinicId, ...fields } = number.data;
  const [clinic] = await getClinicsByIds([clinicId]);
  if (!clinic) return 'invalidData';

  const isAssigned = await assignNumber(clinic.id, fields);
  revalidatePath('/', 'layout');
  return isAssigned ? 'saved' : 'numberTaken';
}

export async function removeClinicNumber(clinicId: string): Promise<void> {
  await requirePlatformAdministrator();
  await removeNumber(z.string().parse(clinicId));
  revalidatePath('/', 'layout');
}

export async function moveMessagesToClinic(phoneNumberId: string): Promise<boolean> {
  await requirePlatformAdministrator();
  const isMoved = await transferUnroutedMessages(z.string().parse(phoneNumberId));
  revalidatePath('/', 'layout');
  return isMoved;
}
