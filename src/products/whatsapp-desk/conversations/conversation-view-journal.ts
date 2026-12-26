import 'server-only';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { database } from '@/core/database/client';
import { conversationViews } from '@/core/database/schema';
import type { StaffMember } from '../authentication/staff.types';

/** The admin panel reloads itself every few seconds: one visit must not fill the journal. */
const REPEAT_INTERVAL_IN_MS = 15 * 60 * 1000;

/**
 * Records that a platform administrator has opened the conversations of a clinic: who, when and which clinic.
 * Call it before reading the messages. `conversationId` is null when only the list is open.
 */
export async function recordConversationView(
  staff: StaffMember,
  clinicId: string,
  conversationId: string | null,
): Promise<void> {
  if (staff.role !== 'platformAdministrator') return;

  const now = new Date();
  const recentViewCount = await database.$count(
    conversationViews,
    and(
      eq(conversationViews.accountId, staff.id),
      eq(conversationViews.clinicId, clinicId),
      conversationId ? eq(conversationViews.conversationId, conversationId) : isNull(conversationViews.conversationId),
      gt(conversationViews.createdAt, new Date(now.getTime() - REPEAT_INTERVAL_IN_MS)),
    ),
  );
  if (recentViewCount > 0) return;

  await database
    .insert(conversationViews)
    .values({ id: crypto.randomUUID(), accountId: staff.id, clinicId, conversationId, createdAt: now });
}
