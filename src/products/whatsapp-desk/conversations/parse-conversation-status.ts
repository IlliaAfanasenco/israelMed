import { conversationStatuses } from '@/core/database/schema';
import type { ConversationStatus } from './conversation.types';

/** Reads the status from the page address, ignoring unknown values. */
export function parseConversationStatus(value: string | string[] | undefined): ConversationStatus | undefined {
  return conversationStatuses.find((status) => status === value);
}
