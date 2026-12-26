CREATE TABLE `clinic_photos` (
	`id` text PRIMARY KEY NOT NULL,
	`clinic_id` text NOT NULL,
	`content_type` text NOT NULL,
	`content` blob NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `clinic_photos_clinic` ON `clinic_photos` (`clinic_id`);--> statement-breakpoint
CREATE TABLE `clinics` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`city_id` text NOT NULL,
	`address` text NOT NULL,
	`latitude` real NOT NULL,
	`longitude` real NOT NULL,
	`rating` real NOT NULL,
	`review_count` integer NOT NULL,
	`photo_url` text NOT NULL,
	`treatments` text NOT NULL,
	`health_funds` text NOT NULL,
	`languages` text NOT NULL,
	`weekly_hours` text NOT NULL,
	`is_demo` integer NOT NULL,
	`is_published` integer NOT NULL,
	`sort_order` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `clinics_sort_order` ON `clinics` (`sort_order`);--> statement-breakpoint
-- The fictional demo clinics that used to live in the code
INSERT INTO `clinics` (`id`, `name`, `city_id`, `address`, `latitude`, `longitude`, `rating`, `review_count`, `photo_url`, `treatments`, `health_funds`, `languages`, `weekly_hours`, `is_demo`, `is_published`, `sort_order`, `created_at`) VALUES
	('cedar-dental-studio', 'Cedar Dental Studio', 'telAviv', '{"en":"84 Dizengoff St, Tel Aviv","ru":"ул. Дизенгоф, 84, Тель-Авив","he":"דיזנגוף 84, תל אביב"}', 32.07981, 34.77348, 4.9, 128, '/images/clinics/cedar.jpg', '["implants","whitening","crowns","veneers"]', '["clalit","maccabi","private"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"20:00"},"monday":{"opensAt":"09:00","closesAt":"20:00"},"tuesday":{"opensAt":"09:00","closesAt":"20:00"},"wednesday":{"opensAt":"09:00","closesAt":"20:00"},"thursday":{"opensAt":"09:00","closesAt":"20:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 10, 1798000000000),
	('olive-family-dental', 'Olive Family Dental', 'telAviv', '{"en":"32 Ben Yehuda St, Tel Aviv","ru":"ул. Бен-Йехуда, 32, Тель-Авив","he":"בן יהודה 32, תל אביב"}', 32.07599, 34.76789, 4.8, 96, '/images/clinics/olive.jpg', '["orthodontics","kidsDentistry"]', '["clalit","meuhedet"]', '["hebrew","english","french"]', '{"sunday":{"opensAt":"08:30","closesAt":"19:00"},"monday":{"opensAt":"08:30","closesAt":"19:00"},"tuesday":{"opensAt":"08:30","closesAt":"19:00"},"wednesday":{"opensAt":"08:30","closesAt":"19:00"},"thursday":{"opensAt":"08:30","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 20, 1798000000000),
	('coastline-dental', 'Coastline Dental', 'telAviv', '{"en":"14 HaYarkon St, Tel Aviv","ru":"ул. ха-Яркон, 14, Тель-Авив","he":"הירקון 14, תל אביב"}', 32.0698, 34.76462, 4.9, 152, '/images/clinics/coastline.jpg', '["implants","whitening","veneers","cleaning"]', '["maccabi","leumit","private"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"20:00"},"monday":{"opensAt":"09:00","closesAt":"20:00"},"tuesday":{"opensAt":"09:00","closesAt":"20:00"},"wednesday":{"opensAt":"09:00","closesAt":"20:00"},"thursday":{"opensAt":"09:00","closesAt":"20:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 30, 1798000000000),
	('nordau-dental-care', 'Nordau Dental Care', 'telAviv', '{"en":"57 Nordau Blvd, Tel Aviv","ru":"бул. Нордау, 57, Тель-Авив","he":"שדרות נורדאו 57, תל אביב"}', 32.08632, 34.78272, 4.7, 76, '/images/clinics/nordau.jpg', '["checkUp","cleaning","fillings","rootCanal"]', '["clalit","leumit"]', '["hebrew","russian"]', '{"sunday":{"opensAt":"08:00","closesAt":"17:00"},"monday":{"opensAt":"08:00","closesAt":"17:00"},"tuesday":{"opensAt":"08:00","closesAt":"17:00"},"wednesday":{"opensAt":"08:00","closesAt":"17:00"},"thursday":{"opensAt":"08:00","closesAt":"17:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 40, 1798000000000),
	('palm-dental-center', 'Palm Dental Center', 'telAviv', '{"en":"141 Ibn Gabirol St, Tel Aviv","ru":"ул. Ибн-Габироль, 141, Тель-Авив","he":"אבן גבירול 141, תל אביב"}', 32.08277, 34.78972, 4.8, 115, '/images/clinics/palm.jpg', '["kidsDentistry","fillings","checkUp","cleaning"]', '["maccabi","meuhedet","leumit"]', '["hebrew","english","russian","arabic"]', '{"sunday":{"opensAt":"09:00","closesAt":"18:00"},"monday":{"opensAt":"09:00","closesAt":"18:00"},"tuesday":{"opensAt":"09:00","closesAt":"18:00"},"wednesday":{"opensAt":"09:00","closesAt":"18:00"},"thursday":{"opensAt":"09:00","closesAt":"18:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 50, 1798000000000),
	('marina-smile-clinic', 'Marina Smile Clinic', 'telAviv', '{"en":"9 Yordei HaSira St, Tel Aviv","ru":"ул. Йордей ха-Сира, 9, Тель-Авив","he":"יורדי הסירה 9, תל אביב"}', 32.08369, 34.76967, 4.9, 84, '/images/clinics/coastline.jpg', '["veneers","whitening","crowns"]', '["private","maccabi"]', '["hebrew","english","french"]', '{"sunday":{"opensAt":"10:00","closesAt":"20:00"},"monday":{"opensAt":"10:00","closesAt":"20:00"},"tuesday":{"opensAt":"10:00","closesAt":"20:00"},"wednesday":{"opensAt":"10:00","closesAt":"20:00"},"thursday":{"opensAt":"10:00","closesAt":"20:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 60, 1798000000000),
	('rothschild-dental-house', 'Rothschild Dental House', 'telAviv', '{"en":"45 Rothschild Blvd, Tel Aviv","ru":"бул. Ротшильда, 45, Тель-Авив","he":"שדרות רוטשילד 45, תל אביב"}', 32.06868, 34.779, 4.8, 143, '/images/clinics/nordau.jpg', '["implants","rootCanal","crowns","fillings"]', '["clalit","meuhedet","private"]', '["hebrew","english"]', '{"sunday":{"opensAt":"08:00","closesAt":"20:00"},"monday":{"opensAt":"08:00","closesAt":"20:00"},"tuesday":{"opensAt":"08:00","closesAt":"20:00"},"wednesday":{"opensAt":"08:00","closesAt":"20:00"},"thursday":{"opensAt":"08:00","closesAt":"20:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 70, 1798000000000),
	('habima-dental-group', 'Habima Dental Group', 'telAviv', '{"en":"6 Marmorek St, Tel Aviv","ru":"ул. Марморек, 6, Тель-Авив","he":"מרמורק 6, תל אביב"}', 32.07125, 34.78692, 4.7, 61, '/images/clinics/olive.jpg', '["orthodontics","checkUp","cleaning"]', '["clalit","maccabi","meuhedet"]', '["hebrew","russian","amharic"]', '{"sunday":{"opensAt":"09:00","closesAt":"19:00"},"monday":{"opensAt":"09:00","closesAt":"19:00"},"tuesday":{"opensAt":"09:00","closesAt":"19:00"},"wednesday":{"opensAt":"09:00","closesAt":"19:00"},"thursday":{"opensAt":"09:00","closesAt":"19:00"},"friday":null,"saturday":null}', 1, 1, 80, 1798000000000),
	('jaffa-gate-dental', 'Jaffa Gate Dental', 'jerusalem', '{"en":"97 Jaffa Rd, Jerusalem","ru":"ул. Яффо, 97, Иерусалим","he":"יפו 97, ירושלים"}', 31.7853, 35.2127, 4.8, 134, '/images/clinics/nordau.jpg', '["implants","crowns","rootCanal","fillings"]', '["clalit","meuhedet"]', '["hebrew","english","arabic"]', '{"sunday":{"opensAt":"08:00","closesAt":"19:00"},"monday":{"opensAt":"08:00","closesAt":"19:00"},"tuesday":{"opensAt":"08:00","closesAt":"19:00"},"wednesday":{"opensAt":"08:00","closesAt":"19:00"},"thursday":{"opensAt":"08:00","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 90, 1798000000000),
	('rehavia-dental-studio', 'Rehavia Dental Studio', 'jerusalem', '{"en":"24 Keren Kayemet St, Jerusalem","ru":"ул. Керен-Каемет, 24, Иерусалим","he":"קרן קיימת 24, ירושלים"}', 31.7756, 35.2136, 4.9, 88, '/images/clinics/cedar.jpg', '["veneers","whitening","cleaning"]', '["private","maccabi"]', '["hebrew","english","french"]', '{"sunday":{"opensAt":"09:00","closesAt":"18:00"},"monday":{"opensAt":"09:00","closesAt":"18:00"},"tuesday":{"opensAt":"09:00","closesAt":"18:00"},"wednesday":{"opensAt":"09:00","closesAt":"18:00"},"thursday":{"opensAt":"09:00","closesAt":"18:00"},"friday":null,"saturday":null}', 1, 1, 100, 1798000000000),
	('talpiot-family-dental', 'Talpiot Family Dental', 'jerusalem', '{"en":"15 Hebron Rd, Jerusalem","ru":"Хевронское шоссе, 15, Иерусалим","he":"דרך חברון 15, ירושלים"}', 31.7588, 35.2217, 4.6, 102, '/images/clinics/olive.jpg', '["kidsDentistry","orthodontics","checkUp"]', '["clalit","maccabi","leumit"]', '["hebrew","russian","amharic"]', '{"sunday":{"opensAt":"08:30","closesAt":"18:30"},"monday":{"opensAt":"08:30","closesAt":"18:30"},"tuesday":{"opensAt":"08:30","closesAt":"18:30"},"wednesday":{"opensAt":"08:30","closesAt":"18:30"},"thursday":{"opensAt":"08:30","closesAt":"18:30"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 110, 1798000000000),
	('beit-hakerem-smiles', 'Beit HaKerem Smiles', 'jerusalem', '{"en":"30 HeHalutz St, Jerusalem","ru":"ул. хе-Халуц, 30, Иерусалим","he":"החלוץ 30, ירושלים"}', 31.7787, 35.1896, 4.7, 57, '/images/clinics/palm.jpg', '["checkUp","cleaning","fillings"]', '["meuhedet","leumit"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"17:00"},"monday":{"opensAt":"09:00","closesAt":"17:00"},"tuesday":{"opensAt":"09:00","closesAt":"17:00"},"wednesday":{"opensAt":"09:00","closesAt":"17:00"},"thursday":{"opensAt":"09:00","closesAt":"17:00"},"friday":null,"saturday":null}', 1, 1, 120, 1798000000000),
	('carmel-view-dental', 'Carmel View Dental', 'haifa', '{"en":"120 HaNassi Blvd, Haifa","ru":"бул. ха-Наси, 120, Хайфа","he":"שדרות הנשיא 120, חיפה"}', 32.8078, 34.9857, 4.9, 117, '/images/clinics/cedar.jpg', '["implants","veneers","whitening"]', '["maccabi","private"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"19:00"},"monday":{"opensAt":"09:00","closesAt":"19:00"},"tuesday":{"opensAt":"09:00","closesAt":"19:00"},"wednesday":{"opensAt":"09:00","closesAt":"19:00"},"thursday":{"opensAt":"09:00","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 130, 1798000000000),
	('german-colony-dental', 'German Colony Dental', 'haifa', '{"en":"38 Ben Gurion Blvd, Haifa","ru":"бул. Бен-Гурион, 38, Хайфа","he":"שדרות בן גוריון 38, חיפה"}', 32.8189, 34.9891, 4.8, 91, '/images/clinics/palm.jpg', '["crowns","rootCanal","fillings","checkUp"]', '["clalit","leumit"]', '["hebrew","arabic","english"]', '{"sunday":{"opensAt":"08:00","closesAt":"18:00"},"monday":{"opensAt":"08:00","closesAt":"18:00"},"tuesday":{"opensAt":"08:00","closesAt":"18:00"},"wednesday":{"opensAt":"08:00","closesAt":"18:00"},"thursday":{"opensAt":"08:00","closesAt":"18:00"},"friday":null,"saturday":{"opensAt":"10:00","closesAt":"15:00"}}', 1, 1, 140, 1798000000000),
	('hadar-family-dentistry', 'Hadar Family Dentistry', 'haifa', '{"en":"41 Herzl St, Haifa","ru":"ул. Герцля, 41, Хайфа","he":"הרצל 41, חיפה"}', 32.8094, 35.0009, 4.6, 139, '/images/clinics/olive.jpg', '["kidsDentistry","orthodontics","cleaning"]', '["clalit","maccabi","meuhedet","leumit"]', '["hebrew","russian","arabic"]', '{"sunday":{"opensAt":"08:00","closesAt":"19:00"},"monday":{"opensAt":"08:00","closesAt":"19:00"},"tuesday":{"opensAt":"08:00","closesAt":"19:00"},"wednesday":{"opensAt":"08:00","closesAt":"19:00"},"thursday":{"opensAt":"08:00","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 150, 1798000000000),
	('bat-galim-dental', 'Bat Galim Dental', 'haifa', '{"en":"12 Bat Galim Ave, Haifa","ru":"просп. Бат-Галим, 12, Хайфа","he":"שדרות בת גלים 12, חיפה"}', 32.833, 34.978, 4.7, 48, '/images/clinics/coastline.jpg', '["checkUp","cleaning","whitening"]', '["clalit","meuhedet"]', '["hebrew","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"17:00"},"monday":{"opensAt":"09:00","closesAt":"17:00"},"tuesday":{"opensAt":"09:00","closesAt":"17:00"},"wednesday":{"opensAt":"09:00","closesAt":"17:00"},"thursday":{"opensAt":"09:00","closesAt":"17:00"},"friday":null,"saturday":null}', 1, 1, 160, 1798000000000),
	('azure-coast-dental', 'Azure Coast Dental', 'netanya', '{"en":"18 Nitza Blvd, Netanya","ru":"бул. Ница, 18, Нетания","he":"שדרות ניצה 18, נתניה"}', 32.3239, 34.8501, 4.9, 109, '/images/clinics/coastline.jpg', '["implants","whitening","veneers"]', '["maccabi","private"]', '["hebrew","french","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"19:00"},"monday":{"opensAt":"09:00","closesAt":"19:00"},"tuesday":{"opensAt":"09:00","closesAt":"19:00"},"wednesday":{"opensAt":"09:00","closesAt":"19:00"},"thursday":{"opensAt":"09:00","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 170, 1798000000000),
	('independence-dental', 'Independence Dental', 'netanya', '{"en":"7 Herzl St, Netanya","ru":"ул. Герцля, 7, Нетания","he":"הרצל 7, נתניה"}', 32.3292, 34.8551, 4.7, 73, '/images/clinics/nordau.jpg', '["crowns","fillings","rootCanal","checkUp"]', '["clalit","leumit"]', '["hebrew","russian","french"]', '{"sunday":{"opensAt":"08:00","closesAt":"18:00"},"monday":{"opensAt":"08:00","closesAt":"18:00"},"tuesday":{"opensAt":"08:00","closesAt":"18:00"},"wednesday":{"opensAt":"08:00","closesAt":"18:00"},"thursday":{"opensAt":"08:00","closesAt":"18:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 180, 1798000000000),
	('poleg-kids-dental', 'Poleg Kids Dental', 'netanya', '{"en":"3 HaMelachim St, Netanya","ru":"ул. ха-Мелахим, 3, Нетания","he":"המלכים 3, נתניה"}', 32.3345, 34.864, 4.8, 66, '/images/clinics/olive.jpg', '["kidsDentistry","orthodontics","cleaning"]', '["clalit","maccabi","meuhedet"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"18:00"},"monday":{"opensAt":"09:00","closesAt":"18:00"},"tuesday":{"opensAt":"09:00","closesAt":"18:00"},"wednesday":{"opensAt":"09:00","closesAt":"18:00"},"thursday":{"opensAt":"09:00","closesAt":"18:00"},"friday":null,"saturday":null}', 1, 1, 190, 1798000000000),
	('negev-dental-center', 'Negev Dental Center', 'beerSheva', '{"en":"52 Rager Blvd, Be’er Sheva","ru":"бул. Рагер, 52, Беэр-Шева","he":"שדרות רגר 52, באר שבע"}', 31.2561, 34.796, 4.8, 121, '/images/clinics/palm.jpg', '["implants","crowns","rootCanal"]', '["clalit","maccabi"]', '["hebrew","russian","arabic"]', '{"sunday":{"opensAt":"08:00","closesAt":"20:00"},"monday":{"opensAt":"08:00","closesAt":"20:00"},"tuesday":{"opensAt":"08:00","closesAt":"20:00"},"wednesday":{"opensAt":"08:00","closesAt":"20:00"},"thursday":{"opensAt":"08:00","closesAt":"20:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 200, 1798000000000),
	('old-city-dental', 'Old City Dental', 'beerSheva', '{"en":"29 HaAtzmaut St, Be’er Sheva","ru":"ул. ха-Ацмаут, 29, Беэр-Шева","he":"העצמאות 29, באר שבע"}', 31.2389, 34.79, 4.6, 54, '/images/clinics/nordau.jpg', '["checkUp","fillings","cleaning"]', '["clalit","leumit"]', '["hebrew","arabic","amharic"]', '{"sunday":{"opensAt":"08:30","closesAt":"17:30"},"monday":{"opensAt":"08:30","closesAt":"17:30"},"tuesday":{"opensAt":"08:30","closesAt":"17:30"},"wednesday":{"opensAt":"08:30","closesAt":"17:30"},"thursday":{"opensAt":"08:30","closesAt":"17:30"},"friday":null,"saturday":null}', 1, 1, 210, 1798000000000),
	('campus-smile-clinic', 'Campus Smile Clinic', 'beerSheva', '{"en":"11 Ben Gurion Blvd, Be’er Sheva","ru":"бул. Бен-Гурион, 11, Беэр-Шева","he":"שדרות בן גוריון 11, באר שבע"}', 31.2593, 34.8021, 4.7, 83, '/images/clinics/cedar.jpg', '["whitening","orthodontics","veneers"]', '["meuhedet","private"]', '["hebrew","english","russian"]', '{"sunday":{"opensAt":"09:00","closesAt":"19:00"},"monday":{"opensAt":"09:00","closesAt":"19:00"},"tuesday":{"opensAt":"09:00","closesAt":"19:00"},"wednesday":{"opensAt":"09:00","closesAt":"19:00"},"thursday":{"opensAt":"09:00","closesAt":"19:00"},"friday":{"opensAt":"09:00","closesAt":"13:00"},"saturday":null}', 1, 1, 220, 1798000000000);
--> statement-breakpoint
CREATE TABLE `whatsapp_conversation_views` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`clinic_id` text NOT NULL,
	`conversation_id` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `staff_accounts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `whatsapp_conversation_views_clinic` ON `whatsapp_conversation_views` (`clinic_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `staff_sign_in_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`subject_hash` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `staff_sign_in_attempts_subject` ON `staff_sign_in_attempts` (`subject_hash`,`created_at`);--> statement-breakpoint
CREATE TABLE `staff_accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`password_hash` text NOT NULL,
	`must_change_password` integer DEFAULT false NOT NULL,
	`role` text NOT NULL,
	`clinic_id` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "staff_accounts_role" CHECK("staff_accounts"."role" in ('platformAdministrator', 'clinicAdministrator', 'operator')),
	CONSTRAINT "staff_accounts_role_clinic" CHECK(("staff_accounts"."role" = 'platformAdministrator') = ("staff_accounts"."clinic_id" is null))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `staff_accounts_email_unique` ON `staff_accounts` (`email`);--> statement-breakpoint
CREATE INDEX `staff_accounts_clinic` ON `staff_accounts` (`clinic_id`);--> statement-breakpoint
CREATE TABLE `staff_sessions` (
	`key_hash` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`account_id`) REFERENCES `staff_accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `staff_sessions_account` ON `staff_sessions` (`account_id`);--> statement-breakpoint
CREATE TABLE `whatsapp_unrouted_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`phone_number_id` text NOT NULL,
	`whatsapp_message_id` text NOT NULL,
	`patient_phone` text,
	`whatsapp_user_id` text,
	`sender_name` text,
	`text` text NOT NULL,
	`sent_at` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_unrouted_messages_whatsapp_message_id_unique` ON `whatsapp_unrouted_messages` (`whatsapp_message_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_unrouted_messages_number` ON `whatsapp_unrouted_messages` (`phone_number_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_unrouted_messages_created` ON `whatsapp_unrouted_messages` (`created_at`);--> statement-breakpoint
CREATE TABLE `whatsapp_numbers` (
	`id` text PRIMARY KEY NOT NULL,
	`clinic_id` text NOT NULL,
	`phone_number_id` text NOT NULL,
	`display_phone` text NOT NULL,
	`access_token_variable` text DEFAULT 'WHATSAPP_ACCESS_TOKEN' NOT NULL,
	`is_enabled` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "whatsapp_numbers_token_variable" CHECK("whatsapp_numbers"."access_token_variable" = 'WHATSAPP_ACCESS_TOKEN' or "whatsapp_numbers"."access_token_variable" glob 'WHATSAPP_ACCESS_TOKEN_?*')
);
--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_numbers_clinic_id_unique` ON `whatsapp_numbers` (`clinic_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_numbers_phone_number_id_unique` ON `whatsapp_numbers` (`phone_number_id`);--> statement-breakpoint
DROP INDEX `whatsapp_conversations_patient_phone_unique`;--> statement-breakpoint
DROP INDEX `whatsapp_conversations_whatsapp_user_id_unique`;--> statement-breakpoint
DROP INDEX `whatsapp_conversations_last_message`;--> statement-breakpoint
-- The migrator turns foreign keys off before the transaction, so dropping the old table keeps the messages
CREATE TABLE `__new_whatsapp_conversations` (
	`id` text PRIMARY KEY NOT NULL,
	`clinic_id` text NOT NULL,
	`patient_phone` text,
	`whatsapp_user_id` text,
	`patient_name` text NOT NULL,
	`language` text NOT NULL,
	`status` text NOT NULL,
	`unread_count` integer DEFAULT 0 NOT NULL,
	`last_message_text` text DEFAULT '' NOT NULL,
	`last_message_at` integer NOT NULL,
	`last_patient_message_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
-- Old conversations had no clinic: take the clinic of the patient's latest request, otherwise Palm Dental Center
INSERT INTO `__new_whatsapp_conversations`("id", "clinic_id", "patient_phone", "whatsapp_user_id", "patient_name", "language", "status", "unread_count", "last_message_text", "last_message_at", "last_patient_message_at", "created_at") SELECT "id", coalesce((SELECT a."clinic_id" FROM `appointments` a WHERE a."patient_phone" = c."patient_phone" ORDER BY a."created_at" DESC LIMIT 1), 'palm-dental-center'), "patient_phone", "whatsapp_user_id", "patient_name", "language", "status", "unread_count", "last_message_text", "last_message_at", "last_patient_message_at", "created_at" FROM `whatsapp_conversations` c;--> statement-breakpoint
DROP TABLE `whatsapp_conversations`;--> statement-breakpoint
ALTER TABLE `__new_whatsapp_conversations` RENAME TO `whatsapp_conversations`;--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_conversations_clinic_phone` ON `whatsapp_conversations` (`clinic_id`,`patient_phone`);--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_conversations_clinic_user` ON `whatsapp_conversations` (`clinic_id`,`whatsapp_user_id`);--> statement-breakpoint
CREATE INDEX `whatsapp_conversations_last_message` ON `whatsapp_conversations` (`clinic_id`,`last_message_at`);--> statement-breakpoint
CREATE TABLE `__new_whatsapp_auto_reply_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`clinic_id` text,
	`base_rule_id` text,
	`title` text NOT NULL,
	`trigger` text NOT NULL,
	`keywords` text NOT NULL,
	`reply_texts` text NOT NULL,
	`calls_operator` integer NOT NULL,
	`is_enabled` integer NOT NULL,
	`priority` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`base_rule_id`) REFERENCES `whatsapp_auto_reply_rules`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "whatsapp_auto_reply_rules_shared" CHECK("__new_whatsapp_auto_reply_rules"."base_rule_id" is null or "__new_whatsapp_auto_reply_rules"."clinic_id" is not null)
);
--> statement-breakpoint
INSERT INTO `__new_whatsapp_auto_reply_rules`("id", "clinic_id", "base_rule_id", "title", "trigger", "keywords", "reply_texts", "calls_operator", "is_enabled", "priority") SELECT "id", NULL, NULL, "title", "trigger", "keywords", "reply_texts", "calls_operator", "is_enabled", "priority" FROM `whatsapp_auto_reply_rules`;--> statement-breakpoint
DROP TABLE `whatsapp_auto_reply_rules`;--> statement-breakpoint
ALTER TABLE `__new_whatsapp_auto_reply_rules` RENAME TO `whatsapp_auto_reply_rules`;--> statement-breakpoint
CREATE UNIQUE INDEX `whatsapp_auto_reply_rules_replacement` ON `whatsapp_auto_reply_rules` (`clinic_id`,`base_rule_id`);--> statement-breakpoint
CREATE TABLE `__new_appointments` (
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
	`created_at` integer NOT NULL,
	FOREIGN KEY (`clinic_id`) REFERENCES `clinics`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_appointments`("id", "clinic_id", "patient_session_id", "patient_name", "patient_phone", "patient_locale", "treatment_id", "visit_date", "visit_time", "has_whatsapp_consent", "status", "created_at") SELECT "id", "clinic_id", "patient_session_id", "patient_name", "patient_phone", "patient_locale", "treatment_id", "visit_date", "visit_time", "has_whatsapp_consent", "status", "created_at" FROM `appointments`;--> statement-breakpoint
DROP TABLE `appointments`;--> statement-breakpoint
ALTER TABLE `__new_appointments` RENAME TO `appointments`;--> statement-breakpoint
CREATE UNIQUE INDEX `appointments_active_slot` ON `appointments` (`clinic_id`,`visit_date`,`visit_time`) WHERE status in ('new', 'confirmed');--> statement-breakpoint
CREATE INDEX `appointments_patient_session` ON `appointments` (`patient_session_id`);