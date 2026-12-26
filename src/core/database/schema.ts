import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { appointmentStatuses } from '@/core/appointments/appointment.types';
import { treatmentIds } from '@/core/clinics/clinic.types';
import { routing, type Locale } from '@/i18n/routing';

const createdAt = () => integer('created_at', { mode: 'timestamp_ms' }).notNull();

export const appointments = sqliteTable(
  'appointments',
  {
    id: text('id').primaryKey(),
    clinicId: text('clinic_id').notNull(),
    /** Anonymous browser identifier, it lets a patient see their own visits without an account. */
    patientSessionId: text('patient_session_id').notNull(),
    patientName: text('patient_name').notNull(),
    patientPhone: text('patient_phone').notNull(),
    patientLocale: text('patient_locale', { enum: routing.locales }).notNull(),
    treatmentId: text('treatment_id', { enum: treatmentIds }).notNull(),
    visitDate: text('visit_date').notNull(),
    visitTime: text('visit_time').notNull(),
    hasWhatsappConsent: integer('has_whatsapp_consent', { mode: 'boolean' }).notNull(),
    status: text('status', { enum: appointmentStatuses }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    // The database itself guarantees that a time slot cannot be taken twice
    uniqueIndex('appointments_active_slot')
      .on(table.clinicId, table.visitDate, table.visitTime)
      .where(sql`status in ('new', 'confirmed')`),
    index('appointments_patient_session').on(table.patientSessionId),
  ],
);

export const conversationStatuses = ['automatic', 'waitingForOperator', 'withOperator', 'closed'] as const;

export const conversations = sqliteTable(
  'whatsapp_conversations',
  {
    id: text('id').primaryKey(),
    /** Can be missing: WhatsApp hides the number of people who use a username. */
    patientPhone: text('patient_phone').unique(),
    /** Business-scoped user ID (BSUID), WhatsApp sends it with every message. */
    whatsappUserId: text('whatsapp_user_id').unique(),
    patientName: text('patient_name').notNull(),
    language: text('language', { enum: routing.locales }).notNull(),
    status: text('status', { enum: conversationStatuses }).notNull(),
    unreadCount: integer('unread_count').notNull().default(0),
    lastMessageText: text('last_message_text').notNull().default(''),
    lastMessageAt: integer('last_message_at', { mode: 'timestamp_ms' }).notNull(),
    /** Opens the 24-hour window in which free-form replies are allowed. */
    lastPatientMessageAt: integer('last_patient_message_at', { mode: 'timestamp_ms' }),
    createdAt: createdAt(),
  },
  (table) => [index('whatsapp_conversations_last_message').on(table.lastMessageAt)],
);

export const messageAuthors = ['patient', 'assistant', 'operator'] as const;
export const deliveryStatuses = ['received', 'simulated', 'sent', 'delivered', 'read', 'failed'] as const;

export const messages = sqliteTable(
  'whatsapp_messages',
  {
    id: text('id').primaryKey(),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    /** Identifier given by WhatsApp. Unique, so a repeated webhook does not create a duplicate. */
    whatsappMessageId: text('whatsapp_message_id').unique(),
    author: text('author', { enum: messageAuthors }).notNull(),
    text: text('text').notNull(),
    deliveryStatus: text('delivery_status', { enum: deliveryStatuses }).notNull(),
    failureReason: text('failure_reason'),
    createdAt: createdAt(),
  },
  (table) => [index('whatsapp_messages_conversation').on(table.conversationId, table.createdAt)],
);

export const autoReplyTriggers = ['keywords', 'firstMessage', 'noMatch', 'outsideWorkingHours'] as const;

export const autoReplyRules = sqliteTable('whatsapp_auto_reply_rules', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  trigger: text('trigger', { enum: autoReplyTriggers }).notNull(),
  keywords: text('keywords', { mode: 'json' }).$type<string[]>().notNull(),
  replyTexts: text('reply_texts', { mode: 'json' }).$type<Record<Locale, string>>().notNull(),
  callsOperator: integer('calls_operator', { mode: 'boolean' }).notNull(),
  isEnabled: integer('is_enabled', { mode: 'boolean' }).notNull(),
  /** Rules with a smaller number are checked first. */
  priority: integer('priority').notNull(),
});
