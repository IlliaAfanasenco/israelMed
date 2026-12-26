'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requirePlatformAdministrator } from '../authentication/clinic-access';
import { createAutoReplyRule, deleteAutoReplyRule, updateAutoReplyRule } from './auto-reply-repository';

const replyTextSchema = z.string().trim().min(1).max(2000);

const ruleFieldsSchema = z.object({
  title: z.string().trim().min(1).max(80),
  keywords: z.array(z.string().trim().min(1).max(60)).max(60),
  replyTexts: z.object({ en: replyTextSchema, ru: replyTextSchema, he: replyTextSchema }),
  callsOperator: z.boolean(),
  isEnabled: z.boolean(),
});

/** Creates a rule when `ruleId` is null. Returns false if the form is filled in incorrectly. */
export async function saveAutoReplyRule(
  ruleId: string | null,
  fields: z.input<typeof ruleFieldsSchema>,
): Promise<boolean> {
  await requirePlatformAdministrator();
  const parsedFields = ruleFieldsSchema.safeParse(fields);
  if (!parsedFields.success) return false;

  if (ruleId) await updateAutoReplyRule(ruleId, parsedFields.data);
  else await createAutoReplyRule(parsedFields.data);
  revalidatePath('/', 'layout');
  return true;
}

export async function removeAutoReplyRule(ruleId: string): Promise<void> {
  await requirePlatformAdministrator();
  await deleteAutoReplyRule(z.string().parse(ruleId));
  revalidatePath('/', 'layout');
}
