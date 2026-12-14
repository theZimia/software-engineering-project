-- =====================================================================
-- FoodieGo  -  database/schema.sql
-- ---------------------------------------------------------------------
-- Creates the FoodieGo database and its 5 tables for a CLEAN install
-- (MySQL / MariaDB, e.g. XAMPP + phpMyAdmin).
--
--   * Safe to run more than once: every statement uses IF NOT EXISTS and
--     nothing is dropped, so existing data is never deleted.
--   * Already imported the OLD team dump (foodiego_db.sql)? Do NOT use this
--     file. Run  database/upgrade_old_dump.sql  instead (it keeps your data).
--
-- Table relationships (one-to-many arrows):
--   categories --< food_items --< order_items >-- orders >-- users
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `foodiego_db`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `foodiego_db`;

-- ---------------------------------------------------------------------
-- categories: Breakfast, Lunch, Snacks ...  (same table as the old dump)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
  `category_id`   INT          NOT NULL AUTO_INCREMENT,
  `category_name` VARCHAR(100) NOT NULL,
  `description`   TEXT         DEFAULT NULL,
  `image`         VARCHAR(255) DEFAULT NULL,        -- file name inside FoodieGo/public/category-images/
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_categories_name` (`category_name`) -- no two categories with the same name
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ---------------------------------------------------------------------
-- users: students (role = customer) and admins (role = admin)
-- `student_id` is the LOGIN identifier. It is NULL-able only so that old
-- rows keep working; the app always fills it in.
-- `password_hash` stores a bcrypt hash, NEVER the real password.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `user_id`       INT          NOT NULL AUTO_INCREMENT,
  `full_name`     VARCHAR(100) NOT NULL,
  `email`         VARCHAR(150) NOT NULL,            -- auto-generated: <student_id>@easternuni.edu.bd
  `phone`         VARCHAR(20)  DEFAULT NULL,
  `student_id`    VARCHAR(30)  DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role`          ENUM('admin','customer') NOT NULL DEFAULT 'customer',
  `created_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email`      (`email`),
  UNIQUE KEY `uq_users_student_id` (`student_id`)   -- this is what rejects duplicate student IDs
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ---------------------------------------------------------------------
-- food_items: the menu (same table name as the old dump; docs called it "foods")
-- `availability` 1 = shown to students, 0 = hidden (sold out).
-- `image` holds a web path such as /food-images/paratha.jpg or /uploads/abc.jpg
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `food_items` (
  `food_id`      INT           NOT NULL AUTO_INCREMENT,
  `category_id`  INT           NOT NULL,
  `food_name`    VARCHAR(150)  NOT NULL,
  `description`  TEXT          DEFAULT NULL,
  `price`        DECIMAL(10,2) NOT NULL,
  `image`        VARCHAR(255)  DEFAULT NULL,
  `availability` TINYINT(1)    NOT NULL DEFAULT 1,
  `created_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`food_id`),
  UNIQUE KEY `uq_food_category_name` (`category_id`, `food_name`),  -- same dish twice in one category is blocked
  KEY `idx_food_availability_category` (`availability`, `category_id`), -- speeds up "available foods in a category"
  CONSTRAINT `fk_food_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`),
  CONSTRAINT `chk_food_price_positive` CHECK (`price` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ---------------------------------------------------------------------
-- orders: one row per receipt.
-- `order_number` is the receipt number the cashier sees, e.g. FG-20261214-0042
-- `total_amount` is calculated by the SERVER from food_items prices.
-- `payment_status` is set to 'paid' by the cashier/admin when money is collected.
-- `pickup_time` is kept from the old schema (not used by the current flow).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `order_id`       INT           NOT NULL AUTO_INCREMENT,
  `user_id`        INT           NOT NULL,
  `order_number`   VARCHAR(30)   NOT NULL,
  `total_amount`   DECIMAL(10,2) NOT NULL,
  `order_status`   ENUM('pending','accepted','rejected','preparing','ready_for_pickup','completed','canceled')
                   NOT NULL DEFAULT 'pending',
  `payment_status` ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  `pickup_time`    DATETIME      DEFAULT NULL,
  `created_at`     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `uq_orders_order_number` (`order_number`),
  KEY `idx_orders_user`    (`user_id`),                 -- "my orders" lookups
  KEY `idx_orders_status`  (`order_status`),            -- dashboard / admin filters
  KEY `idx_orders_created` (`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ---------------------------------------------------------------------
-- order_items: the lines printed on the receipt.
-- food_name / unit_price / subtotal are COPIED at order time, so old
-- receipts stay correct even if the food is renamed, re-priced or deleted.
-- Deleting an order deletes its lines (CASCADE); deleting a food keeps
-- the line and just sets food_id to NULL.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `order_item_id` INT           NOT NULL AUTO_INCREMENT,
  `order_id`      INT           NOT NULL,
  `food_id`       INT           DEFAULT NULL,
  `food_name`     VARCHAR(150)  NOT NULL,
  `quantity`      INT           NOT NULL,
  `unit_price`    DECIMAL(10,2) NOT NULL,
  `subtotal`      DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `idx_order_items_order` (`order_id`),
  KEY `idx_order_items_food`  (`food_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_food`  FOREIGN KEY (`food_id`)  REFERENCES `food_items` (`food_id`) ON DELETE SET NULL,
  CONSTRAINT `chk_order_items_quantity` CHECK (`quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
