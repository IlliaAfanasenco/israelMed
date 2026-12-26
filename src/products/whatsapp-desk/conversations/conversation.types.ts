import type { autoReplyRules, conversations, messages } from '@/core/database/schema';

export type Conversation = typeof conversations.$inferSelect;
export type ConversationStatus = Conversation['status'];
export type Message = typeof messages.$inferSelect;
export type DeliveryStatus = Message['deliveryStatus'];
export type AutoReplyRule = typeof autoReplyRules.$inferSelect;
