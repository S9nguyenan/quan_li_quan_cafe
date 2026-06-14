ALTER TABLE `order_items`
  ADD COLUMN `size_label` VARCHAR(191) NULL,
  ADD COLUMN `selected_options` JSON NULL;
