import 'server-only';
import { and, asc, eq, isNotNull, isNull, or } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { autoReplyRules } from '@/core/database/schema';
import type { AutoReplyRule } from '../conversations/conversation.types';

/** New rules are checked after the urgent ones, but before the general topics. */
const NEW_RULE_PRIORITY = 25;

export type EditableRuleFields = Pick<
  AutoReplyRule,
  'title' | 'keywords' | 'replyTexts' | 'callsOperator' | 'isEnabled'
>;

const isShared = isNull(autoReplyRules.clinicId);

/** The rules used by every clinic that has not changed them. */
export async function getSharedAutoReplyRules(): Promise<AutoReplyRule[]> {
  return database.select().from(autoReplyRules).where(isShared).orderBy(asc(autoReplyRules.priority));
}

/** What a clinic really answers: its own rules, and the shared rules it has not replaced. */
export async function getClinicAutoReplyRules(clinicId: string): Promise<AutoReplyRule[]> {
  const rules = await database
    .select()
    .from(autoReplyRules)
    .where(or(isShared, eq(autoReplyRules.clinicId, clinicId)))
    .orderBy(asc(autoReplyRules.priority));
  const replacedRuleIds = new Set(rules.map(({ baseRuleId }) => baseRuleId));
  return rules.filter(({ id }) => !replacedRuleIds.has(id));
}

/** `clinicId` is null for a shared rule. */
export async function createAutoReplyRule(clinicId: string | null, fields: EditableRuleFields): Promise<void> {
  await database.insert(autoReplyRules).values({
    ...fields,
    id: crypto.randomUUID(),
    clinicId,
    trigger: 'keywords',
    priority: NEW_RULE_PRIORITY,
  });
}

export async function updateSharedAutoReplyRule(ruleId: string, fields: EditableRuleFields): Promise<void> {
  await database
    .update(autoReplyRules)
    .set(fields)
    .where(and(eq(autoReplyRules.id, ruleId), isShared));
}

/**
 * Changes a rule for one clinic only. A shared rule is not touched: the clinic gets its own replacement of it.
 * Returns false when there is no such rule, or when it belongs to another clinic.
 */
export async function updateClinicAutoReplyRule(
  clinicId: string,
  ruleId: string,
  fields: EditableRuleFields,
): Promise<boolean> {
  return database.transaction(async (transaction) => {
    const [rule] = await transaction
      .select()
      .from(autoReplyRules)
      .where(and(eq(autoReplyRules.id, ruleId), or(isShared, eq(autoReplyRules.clinicId, clinicId))));
    if (!rule) return false;

    if (rule.clinicId === null) {
      await transaction
        .insert(autoReplyRules)
        .values({ ...rule, ...fields, id: crypto.randomUUID(), clinicId, baseRuleId: rule.id })
        .onConflictDoUpdate({ target: [autoReplyRules.clinicId, autoReplyRules.baseRuleId], set: fields });
    } else {
      await transaction
        .update(autoReplyRules)
        .set(fields)
        .where(and(eq(autoReplyRules.id, ruleId), eq(autoReplyRules.clinicId, clinicId)));
    }
    return true;
  });
}

/** Deletes the replacement, so the clinic uses the shared rule again. */
export async function restoreSharedAutoReplyRule(clinicId: string, ruleId: string): Promise<void> {
  await database
    .delete(autoReplyRules)
    .where(
      and(eq(autoReplyRules.id, ruleId), eq(autoReplyRules.clinicId, clinicId), isNotNull(autoReplyRules.baseRuleId)),
    );
}

/**
 * Only keyword rules can be deleted. The greeting and other special replies can be switched off.
 * `clinicId` is null for a shared rule.
 */
export async function deleteAutoReplyRule(clinicId: string | null, ruleId: string): Promise<void> {
  await database
    .delete(autoReplyRules)
    .where(
      and(
        eq(autoReplyRules.id, ruleId),
        clinicId === null ? isShared : eq(autoReplyRules.clinicId, clinicId),
        isNull(autoReplyRules.baseRuleId),
        eq(autoReplyRules.trigger, 'keywords'),
      ),
    );
}
