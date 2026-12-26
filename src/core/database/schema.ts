import { sql } from 'drizzle-orm';
import {
  type AnySQLiteColumn,
  blob,
  check,
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { appointmentStatuses } from '@/core/appointments/appointment.types';
import {
  cityIds,
  treatmentIds,
  type HealthFundId,
  type SpokenLanguageId,
  type TreatmentId,
  type WeeklyHours,
} from '@/core/clinics/clinic.types';
import { routing, type Locale } from '@/i18n/routing';

const createdAt = () => integer('created_at', { mode: 'timestamp_ms' }).notNull();

export const clinics = sqliteTable(
  'clinics',
  {
    /** Also used in the page address: /clinics/cedar-dental-studio */
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    cityId: text('city_id', { enum: cityIds }).notNull(),
    address: text('address', { mode: 'json' }).$type<Record<Locale, string>>().notNull(),
    latitude: real('latitude').notNull(),
    longitude: real('longitude').notNull(),
    rating: real('rating').notNull(),
    reviewCount: integer('review_count').notNull(),
    /** Only the address of the photo. The files themselves are in `clinic_photos`. */
    photoUrl: text('photo_url').notNull(),
    treatments: text('treatments', { mode: 'json' }).$type<TreatmentId[]>().notNull(),
    healthFunds: text('health_funds', { mode: 'json' }).$type<HealthFundId[]>().notNull(),
    languages: text('languages', { mode: 'json' }).$type<SpokenLanguageId[]>().notNull(),
    weeklyHours: text('weekly_hours', { mode: 'json' }).$type<WeeklyHours>().notNull(),
    /** A fictional clinic, it must never look like a real one. */
    isDemo: integer('is_demo', { mode: 'boolean' }).notNull(),
    /** An unpublished clinic is hidden from the search, but its visits and conversations stay. */
    isPublished: integer('is_published', { mode: 'boolean' }).notNull(),
    /** The order of the "Recommended" sorting. */
    sortOrder: integer('sort_order').notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('clinics_sort_order').on(table.sortOrder)],
);

const clinicId = () =>
  text('clinic_id')
    .notNull()
    .references(() => clinics.id);

/** Kept apart from `clinics`, so the clinic list never loads the files. */
export const clinicPhotos = sqliteTable(
  'clinic_photos',
  {
    id: text('id').primaryKey(),
    clinicId: clinicId(),
    contentType: text('content_type').notNull(),
    content: blob('content', { mode: 'buffer' }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('clinic_photos_clinic').on(table.clinicId)],
);

export const appointments = sqliteTable(
  'appointments',
  {
    id: text('id').primaryKey(),
    clinicId: clinicId(),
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
    clinicId: clinicId(),
    /** Can be missing: WhatsApp hides the number of people who use a username. */
    patientPhone: text('patient_phone'),
    /** Business-scoped user ID (BSUID), WhatsApp sends it with every message. */
    whatsappUserId: text('whatsapp_user_id'),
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
  (table) => [
    // One patient can write to several clinics, and each clinic has its own conversation
    uniqueIndex('whatsapp_conversations_clinic_phone').on(table.clinicId, table.patientPhone),
    uniqueIndex('whatsapp_conversations_clinic_user').on(table.clinicId, table.whatsappUserId),
    index('whatsapp_conversations_last_message').on(table.clinicId, table.lastMessageAt),
  ],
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
    /** The clinic number that received or sent the message. Empty when the clinic had no number. */
    phoneNumberId: text('phone_number_id'),
    author: text('author', { enum: messageAuthors }).notNull(),
    text: text('text').notNull(),
    deliveryStatus: text('delivery_status', { enum: deliveryStatuses }).notNull(),
    failureReason: text('failure_reason'),
    createdAt: createdAt(),
  },
  (table) => [index('whatsapp_messages_conversation').on(table.conversationId, table.createdAt)],
);

export const autoReplyTriggers = ['keywords', 'firstMessage', 'noMatch', 'outsideWorkingHours'] as const;

export const autoReplyRules = sqliteTable(
  'whatsapp_auto_reply_rules',
  {
    id: text('id').primaryKey(),
    /** Empty for the rules shared by all clinics. */
    clinicId: text('clinic_id').references(() => clinics.id),
    /** The shared rule that this clinic rule replaces. */
    baseRuleId: text('base_rule_id').references((): AnySQLiteColumn => autoReplyRules.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    trigger: text('trigger', { enum: autoReplyTriggers }).notNull(),
    keywords: text('keywords', { mode: 'json' }).$type<string[]>().notNull(),
    replyTexts: text('reply_texts', { mode: 'json' }).$type<Record<Locale, string>>().notNull(),
    callsOperator: integer('calls_operator', { mode: 'boolean' }).notNull(),
    isEnabled: integer('is_enabled', { mode: 'boolean' }).notNull(),
    /** Rules with a smaller number are checked first. */
    priority: integer('priority').notNull(),
  },
  (table) => [
    uniqueIndex('whatsapp_auto_reply_rules_replacement').on(table.clinicId, table.baseRuleId),
    check('whatsapp_auto_reply_rules_shared', sql`${table.baseRuleId} is null or ${table.clinicId} is not null`),
  ],
);

/** The WhatsApp number of each clinic. The access token is never stored here, only the name of its variable. */
export const whatsappNumbers = sqliteTable(
  'whatsapp_numbers',
  {
    id: text('id').primaryKey(),
    clinicId: clinicId().unique(),
    /** Identifier from the Meta dashboard, not the phone number itself. */
    phoneNumberId: text('phone_number_id').notNull().unique(),
    displayPhone: text('display_phone').notNull(),
    accessTokenVariable: text('access_token_variable').notNull().default('WHATSAPP_ACCESS_TOKEN'),
    createdAt: createdAt(),
  },
  (table) => [
    check(
      'whatsapp_numbers_token_variable',
      sql`${table.accessTokenVariable} = 'WHATSAPP_ACCESS_TOKEN' or ${table.accessTokenVariable} glob 'WHATSAPP_ACCESS_TOKEN_?*'`,
    ),
  ],
);

/** Messages sent to a number that belongs to no clinic yet. */
export const unroutedMessages = sqliteTable(
  'whatsapp_unrouted_messages',
  {
    id: text('id').primaryKey(),
    phoneNumberId: text('phone_number_id').notNull(),
    /** Unique, so a repeated webhook does not create a duplicate. */
    whatsappMessageId: text('whatsapp_message_id').notNull().unique(),
    patientPhone: text('patient_phone'),
    whatsappUserId: text('whatsapp_user_id'),
    senderName: text('sender_name'),
    text: text('text').notNull(),
    sentAt: integer('sent_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    index('whatsapp_unrouted_messages_number').on(table.phoneNumberId),
    index('whatsapp_unrouted_messages_created').on(table.createdAt),
  ],
);

export const staffRoles = ['platformAdministrator', 'clinicAdministrator', 'operator'] as const;

export const staffAccounts = sqliteTable(
  'staff_accounts',
  {
    id: text('id').primaryKey(),
    /** Always in lower case. */
    email: text('email').notNull().unique(),
    name: text('name').notNull(),
    passwordHash: text('password_hash').notNull(),
    mustChangePassword: integer('must_change_password', { mode: 'boolean' }).notNull().default(false),
    /** Empty when the person has chosen the password. */
    temporaryPasswordExpiresAt: integer('temporary_password_expires_at', { mode: 'timestamp_ms' }),
    role: text('role', { enum: staffRoles }).notNull(),
    /** Empty only for platform administrators. */
    clinicId: text('clinic_id').references(() => clinics.id),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: createdAt(),
  },
  (table) => [
    index('staff_accounts_clinic').on(table.clinicId),
    check('staff_accounts_role', sql`${table.role} in ('platformAdministrator', 'clinicAdministrator', 'operator')`),
    check('staff_accounts_role_clinic', sql`(${table.role} = 'platformAdministrator') = (${table.clinicId} is null)`),
  ],
);

export const staffSessions = sqliteTable(
  'staff_sessions',
  {
    /** SHA-256 of the key in the cookie: a copy of the database does not let anybody in. */
    keyHash: text('key_hash').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => staffAccounts.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('staff_sessions_account').on(table.accountId)],
);

/** Recent failed sign-ins. Emails and IP addresses are stored only as hashes. */
export const signInAttempts = sqliteTable(
  'staff_sign_in_attempts',
  {
    id: text('id').primaryKey(),
    subjectHash: text('subject_hash').notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('staff_sign_in_attempts_subject').on(table.subjectHash, table.createdAt)],
);

/** Which platform administrator looked at the conversations of which clinic, and when. */
export const conversationViews = sqliteTable(
  'whatsapp_conversation_views',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id')
      .notNull()
      .references(() => staffAccounts.id),
    clinicId: clinicId(),
    /** Empty when only the list was open. */
    conversationId: text('conversation_id'),
    createdAt: createdAt(),
  },
  (table) => [index('whatsapp_conversation_views_clinic').on(table.clinicId, table.createdAt)],
);
