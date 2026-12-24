-- FoodieGo one-file setup (morning-checked version, 2026-12-21)
-- Fresh install: creates foodiego_db, 5 tables, 4 categories, 15 food items.
-- No users, no passwords. Images stay in frontend src/assets/Category_img;
-- the database stores only the path.
-- NOTE: if foodiego_db already has these tables with old data (for example
-- the previous 7 categories), ask before importing -- this file does not
-- delete old rows.

CREATE DATABASE IF NOT EXISTS foodiego_db;
USE foodiego_db;

CREATE TABLE IF NOT EXISTS `categories` (
  `category_id` int(11) NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `food_items` (
  `food_id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) NOT NULL,
  `food_name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `availability` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`food_id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `food_items_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `student_id` varchar(30) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','customer') NOT NULL DEFAULT 'customer',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `order_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_number` varchar(30) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `order_status` enum('pending','accepted','rejected','preparing','ready_for_pickup','completed','canceled') DEFAULT 'pending',
  `payment_status` enum('unpaid','paid') DEFAULT 'unpaid',
  `pickup_time` datetime DEFAULT NULL,
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `order_item_id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `food_id` int(11) DEFAULT NULL,
  `food_name` varchar(150) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `order_id` (`order_id`),
  KEY `food_id` (`food_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `food_items` (`food_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Seed: 4 categories (Breakfast, Lunch, Snacks, Desserts).
-- Image paths match the card images committed on foodiego-improvements-v2:
-- src/assets/Category_img/<Category>/<category>-card.jpg
-- Prices are sample prices, change them as needed.

INSERT INTO `categories` (`category_id`, `category_name`, `description`, `image`) VALUES
(1, 'Breakfast', 'Morning items like paratha, egg and khichuri', 'Category_img/Breakfast/breakfast-card.jpg'),
(2, 'Lunch', 'Rice items like fried rice, polao and khichuri', 'Category_img/Lunch/lunch-card.jpg'),
(3, 'Snacks', 'Singara, samosa, sandwich and burger', 'Category_img/Snacks/snacks-card.jpg'),
(4, 'Desserts', 'Cake and ice cream', 'Category_img/Desserts/desserts-card.jpg')
ON DUPLICATE KEY UPDATE `category_name`=VALUES(`category_name`), `description`=VALUES(`description`), `image`=VALUES(`image`);

INSERT INTO `food_items` (`food_id`, `category_id`, `food_name`, `description`, `price`, `image`, `availability`) VALUES
(1, 1, 'Paratha', 'Fresh paratha', 30.00, 'Category_img/Breakfast/breakfast-card.jpg', 1),
(2, 1, 'Egg Fry', 'Fried egg', 30.00, 'Category_img/Breakfast/breakfast-card.jpg', 1),
(3, 1, 'Khichuri', 'Morning khichuri', 80.00, 'Category_img/Breakfast/breakfast-card.jpg', 1),
(4, 1, 'Halua', 'Sweet halua', 40.00, 'Category_img/Breakfast/breakfast-card.jpg', 1),
(5, 1, 'Dal', 'Dal curry', 30.00, 'Category_img/Breakfast/breakfast-card.jpg', 1),
(6, 2, 'Fried Rice', 'Chicken fried rice', 180.00, 'Category_img/Lunch/lunch-card.jpg', 1),
(7, 2, 'Polao with Meat', 'Polao rice with meat', 220.00, 'Category_img/Lunch/lunch-card.jpg', 1),
(8, 2, 'White Rice with Meat', 'White rice with meat curry', 200.00, 'Category_img/Lunch/lunch-card.jpg', 1),
(9, 2, 'Khichuri with Meat', 'Khichuri with meat', 180.00, 'Category_img/Lunch/lunch-card.jpg', 1),
(10, 3, 'Singara', 'Crispy singara', 20.00, 'Category_img/Snacks/snacks-card.jpg', 1),
(11, 3, 'Samosa', 'Crispy samosa', 20.00, 'Category_img/Snacks/snacks-card.jpg', 1),
(12, 3, 'Sandwich', 'Club sandwich', 120.00, 'Category_img/Snacks/snacks-card.jpg', 1),
(13, 3, 'Burger', 'Chicken burger', 150.00, 'Category_img/Snacks/snacks-card.jpg', 1),
(14, 4, 'Cake', 'Chocolate cake slice', 80.00, 'Category_img/Desserts/desserts-card.jpg', 1),
(15, 4, 'Ice Cream', 'Ice cream cup', 60.00, 'Category_img/Desserts/desserts-card.jpg', 1)
ON DUPLICATE KEY UPDATE `category_id`=VALUES(`category_id`), `food_name`=VALUES(`food_name`), `description`=VALUES(`description`), `price`=VALUES(`price`), `image`=VALUES(`image`), `availability`=VALUES(`availability`);
