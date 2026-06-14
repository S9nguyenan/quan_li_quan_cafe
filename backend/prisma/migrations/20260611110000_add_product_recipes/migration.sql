CREATE TABLE `product_recipes` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `product_id` INTEGER NOT NULL,
  `ingredient_id` INTEGER NOT NULL,
  `quantity` DECIMAL(12, 2) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL,

  UNIQUE INDEX `product_recipes_product_id_ingredient_id_key`(`product_id`, `ingredient_id`),
  INDEX `product_recipes_ingredient_id_idx`(`ingredient_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `product_recipes`
  ADD CONSTRAINT `product_recipes_product_id_fkey`
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `product_recipes`
  ADD CONSTRAINT `product_recipes_ingredient_id_fkey`
  FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;
