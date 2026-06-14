SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE `MenuItem` DROP FOREIGN KEY `MenuItem_categoryId_fkey`;
ALTER TABLE `Order` DROP FOREIGN KEY `Order_tableId_fkey`;
ALTER TABLE `Order` DROP FOREIGN KEY `Order_userId_fkey`;
ALTER TABLE `OrderItem` DROP FOREIGN KEY `OrderItem_orderId_fkey`;
ALTER TABLE `OrderItem` DROP FOREIGN KEY `OrderItem_menuItemId_fkey`;
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_orderId_fkey`;

RENAME TABLE
  `User` TO `users`,
  `CafeTable` TO `tables`,
  `Category` TO `categories`,
  `MenuItem` TO `products`,
  `Order` TO `orders`,
  `OrderItem` TO `order_items`,
  `Payment` TO `payments`;

ALTER TABLE `users`
  CHANGE `fullName` `full_name` VARCHAR(191) NOT NULL,
  CHANGE `passwordHash` `password_hash` VARCHAR(191) NOT NULL,
  CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT true,
  CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
  MODIFY `role` VARCHAR(20) NOT NULL;

UPDATE `users` SET `role` = LOWER(`role`);

ALTER TABLE `users`
  MODIFY `role` ENUM('admin', 'staff') NOT NULL DEFAULT 'staff';

ALTER TABLE `tables`
  CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
  MODIFY `status` VARCHAR(20) NOT NULL;

UPDATE `tables`
SET `status` = CASE
  WHEN `status` = 'AVAILABLE' THEN 'empty'
  WHEN `status` = 'OCCUPIED' THEN 'occupied'
  WHEN `status` = 'RESERVED' THEN 'reserved'
  ELSE 'empty'
END;

ALTER TABLE `tables`
  MODIFY `status` ENUM('empty', 'occupied', 'reserved') NOT NULL DEFAULT 'empty';

ALTER TABLE `categories`
  CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;

ALTER TABLE `products`
  CHANGE `imageUrl` `image_url` VARCHAR(191) NULL,
  CHANGE `isActive` `is_active` BOOLEAN NOT NULL DEFAULT true,
  CHANGE `categoryId` `category_id` INTEGER NULL,
  CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL;

CREATE UNIQUE INDEX `products_name_key` ON `products`(`name`);
CREATE INDEX `products_category_id_idx` ON `products`(`category_id`);

ALTER TABLE `orders`
  CHANGE `tableId` `table_id` INTEGER NOT NULL,
  CHANGE `userId` `user_id` INTEGER NOT NULL,
  CHANGE `total` `total_price` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  CHANGE `createdAt` `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CHANGE `updatedAt` `updated_at` DATETIME(3) NOT NULL,
  MODIFY `status` VARCHAR(20) NOT NULL;

UPDATE `orders` SET `status` = LOWER(`status`);

ALTER TABLE `orders`
  MODIFY `status` ENUM('open', 'paid', 'cancelled') NOT NULL DEFAULT 'open',
  DROP COLUMN `subtotal`,
  DROP COLUMN `discount`;

CREATE INDEX `orders_table_id_idx` ON `orders`(`table_id`);
CREATE INDEX `orders_user_id_idx` ON `orders`(`user_id`);

ALTER TABLE `order_items`
  CHANGE `orderId` `order_id` INTEGER NOT NULL,
  CHANGE `menuItemId` `product_id` INTEGER NOT NULL,
  CHANGE `unitPrice` `unit_price` DECIMAL(12, 2) NOT NULL,
  CHANGE `lineTotal` `line_total` DECIMAL(12, 2) NOT NULL,
  ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

CREATE INDEX `order_items_order_id_idx` ON `order_items`(`order_id`);
CREATE INDEX `order_items_product_id_idx` ON `order_items`(`product_id`);

ALTER TABLE `payments`
  CHANGE `orderId` `order_id` INTEGER NOT NULL,
  CHANGE `paidAt` `paid_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  MODIFY `method` VARCHAR(20) NOT NULL,
  ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

UPDATE `payments`
SET `method` = CASE
  WHEN `method` = 'BANK_TRANSFER' THEN 'bank_transfer'
  ELSE LOWER(`method`)
END;

ALTER TABLE `payments`
  MODIFY `method` ENUM('cash', 'card', 'bank_transfer') NOT NULL;

ALTER TABLE `products`
  ADD CONSTRAINT `products_category_id_fkey`
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `orders`
  ADD CONSTRAINT `orders_table_id_fkey`
  FOREIGN KEY (`table_id`) REFERENCES `tables`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `orders`
  ADD CONSTRAINT `orders_user_id_fkey`
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_order_id_fkey`
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_product_id_fkey`
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `payments`
  ADD CONSTRAINT `payments_order_id_fkey`
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;

SET FOREIGN_KEY_CHECKS = 1;
