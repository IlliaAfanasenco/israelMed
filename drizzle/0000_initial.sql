CREATE TABLE `appointments` (
	`id` text PRIMARY KEY NOT NULL,
	`clinic_id` text NOT NULL,
	`patient_session_id` text NOT NULL,
	`patient_name` text NOT NULL,
	`patient_phone` text NOT NULL,
	`patient_locale` text NOT NULL,
	`treatment_id` text NOT NULL,
	`visit_date` text NOT NULL,
	`visit_time` text NOT NULL,
	`has_whatsapp_consent` integer NOT NULL,
	`status` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `appointments_active_slot` ON `appointments` (`clinic_id`,`visit_date`,`visit_time`) WHERE status in ('new', 'confirmed');--> statement-breakpoint
CREATE INDEX `appointments_patient_session` ON `appointments` (`patient_session_id`);--> statement-breakpoint
CREATE TABLE `whatsapp_auto_reply_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`trigger` text NOT NULL,
	`keywords` text NOT NULL,
	`reply_texts` text NOT NULL,
	`calls_operator` integer NOT NULL,
	`is_enabled` integer NOT NULL,
	`priority` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `whatsapp_conversations` (
	`id` text PRIMARY KEY NOT NULL,
	`patient_phone` text,
	`whatsapp_user_id` text,
	`patient_name` text NOT NULL,
	`language` text NOT NULL,
	`status` text NOT NULL,
	`unread_count` integer DEFAULT 0 NOT NULL,
	`last_message_text` text DEFAULT '' NOT NULL,
	`last_message_at` integer NOT NULL,
	`last_patient_message_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_conversations_patient_phone_unique` ON `whatsapp_conversations` (`patient_phone`);--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_conversations_whatsapp_user_id_unique` ON `whatsapp_conversations` (`whatsapp_user_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_conversations_last_message` ON `whatsapp_conversations` (`last_message_at`);--> statement-breakpoint
CREATE TABLE `whatsapp_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`conversation_id` text NOT NULL,
	`whatsapp_message_id` text,
	`author` text NOT NULL,
	`text` text NOT NULL,
	`delivery_status` text NOT NULL,
	`failure_reason` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`conversation_id`) REFERENCES `whatsapp_conversations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_messages_whatsapp_message_id_unique` ON `whatsapp_messages` (`whatsapp_message_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_messages_conversation` ON `whatsapp_messages` (`conversation_id`,`created_at`);