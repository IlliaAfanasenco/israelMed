import 'server-only';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { autoReplyRules } from '@/core/database/schema';
import type { AutoReplyRule } from '../conversations/conversation.types';

/** New rules are checked after the urgent ones, but before the general topics. */
const NEW_RULE_PRIORITY = 25;

export type EditableRuleFields = Pick<
  AutoReplyRule,
  'title' | 'keywords' | 'replyTexts' | 'callsOperator' | 'isEnabled'
>;

/** The rules shared by all clinics. */
export async function getAutoReplyRules(): Promise<AutoReplyRule[]> {
  return database.select().from(autoReplyRules).where(isNull(autoReplyRules.clinicId)).orderBy(asc(autoReplyRules.priority));
}

export async function createAutoReplyRule(fields: EditableRuleFields): Promise<void> {
  await database.insert(autoReplyRules).values({
    ...fields,
    id: crypto.randomUUID(),
    trigger: 'keywords',
    priority: NEW_RULE_PRIORITY,
  });
}

export async function updateAutoReplyRule(ruleId: string, fields: EditableRuleFields): Promise<void> {
  await database.update(autoReplyRules).set(fields).where(and(eq(autoReplyRules.id, ruleId), isNull(autoReplyRules.clinicId)));
}

/** Only keyword rules can be deleted. The greeting and other special replies can be switched off. */
export async function deleteAutoReplyRule(ruleId: string): Promise<void> {
  await database
    .delete(autoReplyRules)
    .where(and(eq(autoReplyRules.id, ruleId), isNull(autoReplyRules.clinicId), eq(autoReplyRules.trigger, 'keywords')));
}
