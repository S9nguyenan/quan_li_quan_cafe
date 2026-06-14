ALTER TABLE `users` ADD COLUMN `is_system_owner` BOOLEAN NOT NULL DEFAULT false;

UPDATE `users`
SET `is_system_owner` = true
WHERE `username` = 'admin1';
