'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireClinicManager, requirePlatformAdministrator } from '../authentication/clinic-access';
import {
  createAutoReplyRule,
  deleteAutoReplyRule,
  restoreSharedAutoReplyRule,
  updateClinicAutoReplyRule,
  updateSharedAutoReplyRule,
} from './auto-reply-repository';

const replyTextSchema = z.string().trim().min(1).max(2000);

const ruleFieldsSchema = z.object({
  title: z.string().trim().min(1).max(80),
  keywords: z.array(z.string().trim().min(1).max(60)).max(60),
  replyTexts: z.object({ en: replyTextSchema, ru: replyTextSchema, he: replyTextSchema }),
  callsOperator: z.boolean(),
  isEnabled: z.boolean(),
});
export type RuleFieldsInput = z.input<typeof ruleFieldsSchema>;

/** Creates a rule for all clinics when `ruleId` is null. Returns false if the form is filled in incorrectly. */
export async function saveSharedAutoReply(ruleId: string | null, fields: RuleFieldsInput): Promise<boolean> {
  await requirePlatformAdministrator();
  const parsedFields = ruleFieldsSchema.safeParse(fields);
  if (!parsedFields.success) return false;

  if (ruleId) await updateSharedAutoReplyRule(ruleId, parsedFields.data);
  else await createAutoReplyRule(null, parsedFields.data);
  revalidatePath('/', 'layout');
  return true;
}

export async function removeSharedAutoReply(ruleId: string): Promise<void> {
  await requirePlatformAdministrator();
  await deleteAutoReplyRule(null, z.string().parse(ruleId));
  revalidatePath('/', 'layout');
}

/** The same for one clinic. Other clinics keep the shared rule. */
export async function saveClinicAutoReply(
  clinicId: string,
  ruleId: string | null,
  fields: RuleFieldsInput,
): Promise<boolean> {
  const { clinic } = await requireClinicManager(clinicId);
  const parsedFields = ruleFieldsSchema.safeParse(fields);
  if (!parsedFields.success) return false;

  if (!ruleId) await createAutoReplyRule(clinic.id, parsedFields.data);
  else if (!(await updateClinicAutoReplyRule(clinic.id, ruleId, parsedFields.data))) return false;
  revalidatePath('/', 'layout');
  return true;
}

export async function removeClinicAutoReply(clinicId: string, ruleId: string): Promise<void> {
  const { clinic } = await requireClinicManager(clinicId);
  await deleteAutoReplyRule(clinic.id, z.string().parse(ruleId));
  revalidatePath('/', 'layout');
}

export async function restoreSharedAutoReply(clinicId: string, ruleId: string): Promise<void> {
  const { clinic } = await requireClinicManager(clinicId);
  await restoreSharedAutoReplyRule(clinic.id, z.string().parse(ruleId));
  revalidatePath('/', 'layout');
}
