-- =====================================================================
-- FoodieGo  -  database/upgrade_old_dump.sql
-- ---------------------------------------------------------------------
-- For teammates who ALREADY imported the old file
--   FoodieGo/src/Database/foodiego_db.sql
-- into their local phpMyAdmin. It upgrades that database IN PLACE:
-- no table is dropped and no row is deleted.
--
-- How to run (phpMyAdmin): select the foodiego_db database -> "SQL" tab ->
-- paste this file -> Go.   Run it ONCE (XAMPP's MariaDB is required, it
-- understands the "IF NOT EXISTS / IF EXISTS" forms used below).
--
-- What changes:
--   users       : column `password` is renamed `password_hash`; created_at added.
--                 !! The OLD rows still contain PLAIN-TEXT passwords. After this
--                 script run  `npm run hash-passwords`  in the backend folder
--                 to turn them into bcrypt hashes (see Docs/database.md).
--   orders      : created_at added (the receipt needs the order date/time);
--                 status columns made NOT NULL; indexes added.
--   food_items  : created_at / updated_at added; a unique key (category_id,
--                 food_name) prevents duplicate dishes.
--   categories  : the five categories used by the website are added.
-- Afterwards run database/seed.sql if you also want the demo canteen menu.
-- =====================================================================
USE `foodiego_db`;

-- ---- users -----------------------------------------------------------
ALTER TABLE `users`
  CHANGE COLUMN IF EXISTS `password` `password_hash` VARCHAR(255) NOT NULL,
  ADD COLUMN IF NOT EXISTS `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- ---- orders ----------------------------------------------------------
ALTER TABLE `orders`
  MODIFY COLUMN `order_status` ENUM('pending','accepted','rejected','preparing','ready_for_pickup','completed','canceled')
    NOT NULL DEFAULT 'pending',
  MODIFY COLUMN `payment_status` ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD INDEX IF NOT EXISTS `idx_orders_status`  (`order_status`),
  ADD INDEX IF NOT EXISTS `idx_orders_created` (`created_at`);

-- The two sample orders in the old dump were placed before created_at existed.
-- Use their pickup time as a sensible order time so receipts do not show "today".
UPDATE `orders`
   SET `created_at` = `pickup_time`
 WHERE `pickup_time` IS NOT NULL
   AND `order_number` IN ('FG-1001', 'FG-1002');

-- ---- food_items ------------------------------------------------------
ALTER TABLE `food_items`
  MODIFY COLUMN `availability` TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD UNIQUE KEY IF NOT EXISTS `uq_food_category_name` (`category_id`, `food_name`),
  ADD INDEX IF NOT EXISTS `idx_food_availability_category` (`availability`, `category_id`);

-- ---- categories ------------------------------------------------------
-- Old categories (Burger, Pizza, ...) are KEPT. Only the missing ones are added.
INSERT IGNORE INTO `categories` (`category_name`, `description`, `image`) VALUES
('Breakfast', 'Start your day with delicious and fresh breakfast.',        'breakfast.jpg'),
('Lunch',     'Enjoy satisfying meals made for your afternoon.',          'lunch.jpg'),
('Snacks',    'Delicious little bites for every moment.',                 'snacks.jpg'),
('Desserts',  'Treat yourself with something sweet and special.',         'desserts.jpg'),
('Drinks',    'Fresh juice, tea and cold drinks to go with your meal.',   'drinks.jpg');
