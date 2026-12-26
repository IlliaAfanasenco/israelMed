ALTER TABLE `staff_accounts` ADD `temporary_password_expires_at` integer;--> statement-breakpoint
-- Temporary passwords given out before this change get the same 7 days, counted from the update
UPDATE `staff_accounts` SET `temporary_password_expires_at` = (unixepoch() + 604800) * 1000 WHERE `must_change_password` = 1;
