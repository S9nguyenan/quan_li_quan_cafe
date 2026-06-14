CREATE TABLE `stock_transactions` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `ingredient_id` INTEGER NOT NULL,
  `user_id` INTEGER NULL,
  `type` ENUM('import', 'adjust', 'consume') NOT NULL,
  `quantity` DECIMAL(12, 2) NOT NULL,
  `before_stock` DECIMAL(12, 2) NOT NULL,
  `after_stock` DECIMAL(12, 2) NOT NULL,
  `note` TEXT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX `stock_transactions_ingredient_id_idx`(`ingredient_id`),
  INDEX `stock_transactions_user_id_idx`(`user_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `stock_transactions`
  ADD CONSTRAINT `stock_transactions_ingredient_id_fkey`
  FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `stock_transactions`
  ADD CONSTRAINT `stock_transactions_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;
