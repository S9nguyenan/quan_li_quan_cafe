ALTER TABLE `payments` ADD COLUMN `cashier_id` INTEGER NULL;

CREATE INDEX `payments_cashier_id_idx` ON `payments`(`cashier_id`);

ALTER TABLE `payments`
  ADD CONSTRAINT `payments_cashier_id_fkey`
  FOREIGN KEY (`cashier_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
