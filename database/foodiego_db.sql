-- FoodieGo database: the ONLY file you need.
-- phpMyAdmin -> Import tab -> choose this file -> Go.
-- It creates foodiego_db if it is missing. If you already have it, your data stays
-- and only the missing things (such as the Bangla menu) are added.

SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS foodiego_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE foodiego_db;

CREATE TABLE IF NOT EXISTS `categories` (
  `category_id` int(11) NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `student_id` varchar(9) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','customer') NOT NULL DEFAULT 'customer',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `student_id` (`student_id`)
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

CREATE TABLE IF NOT EXISTS `orders` (
  `order_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_number` varchar(30) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `order_status` enum('pending','accepted','rejected','preparing','ready_for_pickup','completed','canceled') DEFAULT 'pending',
  `payment_status` enum('unpaid','paid') DEFAULT 'unpaid',
  `pickup_time` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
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

-- Categories (added only if the name is missing)
INSERT INTO categories (category_name, description, image)
SELECT 'Breakfast', 'Morning items like paratha, egg and khichuri', 'Category_img/Breakfast/breakfast-card.jpg' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE category_name = 'Breakfast');
INSERT INTO categories (category_name, description, image)
SELECT 'Lunch', 'Rice items like fried rice, polao and khichuri', 'Category_img/Lunch/lunch-card.jpg' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE category_name = 'Lunch');
INSERT INTO categories (category_name, description, image)
SELECT 'Snacks', 'Singara, samosa, sandwich and burger', 'Category_img/Snacks/snacks-card.jpg' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE category_name = 'Snacks');
INSERT INTO categories (category_name, description, image)
SELECT 'Desserts', 'Cake and ice cream', 'Category_img/Desserts/desserts-card.jpg' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE category_name = 'Desserts');

-- Sample users and orders: only for a brand new (empty) database
SET @fresh = (SELECT COUNT(*) = 0 FROM users);

INSERT INTO `users` (`user_id`, `full_name`, `email`, `phone`, `student_id`, `password_hash`, `role`)
SELECT 1, 'Tamanna Ahmed Tasin', '241400033@easternuni.edu.bd', NULL, '241400033', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 2, 'Ahmed Musa Al Galib', '241400046@easternuni.edu.bd', NULL, '241400046', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 3, 'Umme Salma Zimia', '241400055@easternuni.edu.bd', NULL, '241400055', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 4, 'Test Student', '241400010@easternuni.edu.bd', NULL, '241400010', '$2b$10$MlW3zsF0YdEceLrH1m/1/u0sMsx4hrf68/MzWS86s6SI85AA3NpDu', 'customer' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 5, 'Mehedi Hasan', '241400054@easternuni.edu.bd', NULL, '241400054', '$2b$10$f3h22oIqIBlWmUDkTH.OZumeREQBiINSlU7oI7biEmhtq3mg83ju6', 'customer' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 6, 'shoaib', '241400018@easternuni.edu.bd', NULL, '241400018', '$2b$10$45AR4mKObxmIKyTU.RaXheRTND0aRoYDq3y4KZG0BuSUBBae2rMIu', 'customer' FROM DUAL WHERE @fresh = 1;

INSERT INTO `orders` (`order_id`, `user_id`, `order_number`, `total_amount`, `order_status`, `payment_status`, `pickup_time`, `created_at`)
SELECT 1, 5, 'FG-20261224-0001', 30.00, 'completed', 'paid', NULL, '2026-12-24 14:13:32' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 2, 5, 'FG-20261224-0002', 30.00, 'completed', 'paid', NULL, '2026-12-24 14:13:48' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 3, 5, 'FG-20261224-0003', 140.00, 'completed', 'paid', NULL, '2026-12-24 14:16:26' FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 4, 6, 'FG-20261224-0004', 230.00, 'completed', 'paid', NULL, '2026-12-24 14:34:12' FROM DUAL WHERE @fresh = 1;

INSERT INTO `order_items` (`order_item_id`, `order_id`, `food_id`, `food_name`, `quantity`, `unit_price`, `subtotal`)
SELECT 1, 1, NULL, 'Dal', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 2, 2, NULL, 'Paratha', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 3, 3, NULL, 'Dal', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 4, 3, NULL, 'Egg Fry', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 5, 3, NULL, 'Khichuri', 1, 80.00, 80.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 6, 4, NULL, 'Egg Fry', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 7, 4, NULL, 'Paratha', 3, 30.00, 90.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 8, 4, NULL, 'Dal', 1, 30.00, 30.00 FROM DUAL WHERE @fresh = 1
UNION ALL
SELECT 9, 4, NULL, 'Khichuri', 1, 80.00, 80.00 FROM DUAL WHERE @fresh = 1;

-- Bangla canteen menu
INSERT INTO categories (category_name, description, image)
SELECT 'Drinks', 'Fresh juice and cold drinks', 'Category_img/Drinks/drinks-card.jpg'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM categories WHERE category_name = 'Drinks');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Paratha (পরোটা)', 'Soft, flaky layered paratha, fried fresh every morning.', 15, '/food-images/paratha.jpg'
FROM categories c WHERE c.category_name = 'Breakfast'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Paratha (পরোটা)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Dim Bhaji (ডিম ভাজি)', 'Two farm eggs fried with a pinch of black pepper.', 30, '/food-images/fried-egg.jpg'
FROM categories c WHERE c.category_name = 'Breakfast'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Dim Bhaji (ডিম ভাজি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Alu Bhaji (আলু ভাজি)', 'Thin potato strips tossed with turmeric and green chilli.', 20, '/food-images/alu-bhaji.jpg'
FROM categories c WHERE c.category_name = 'Breakfast'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Alu Bhaji (আলু ভাজি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Moshur Dal (মসুর ডাল)', 'Warm red lentil soup with garlic tempering.', 20, '/food-images/dal.jpg'
FROM categories c WHERE c.category_name = 'Breakfast'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Moshur Dal (মসুর ডাল)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Ruti, Omelette & Cha (নাস্তা কম্বো)', 'Ruti, masala omelette and a cup of milk tea.', 60, '/food-images/ruti-omelette-tea.jpg'
FROM categories c WHERE c.category_name = 'Breakfast'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Ruti, Omelette & Cha (নাস্তা কম্বো)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Khichuri (খিচুড়ি)', 'Yellow rice and lentils cooked with deshi spices.', 70, '/food-images/khichuri.jpg'
FROM categories c WHERE c.category_name = 'Lunch'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Khichuri (খিচুড়ি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Chicken Curry Thali (মুরগির থালি)', 'Steamed rice with chicken curry, dal and side dishes.', 120, '/food-images/rice-chicken-curry.jpg'
FROM categories c WHERE c.category_name = 'Lunch'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Chicken Curry Thali (মুরগির থালি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Special Khichuri Platter (স্পেশাল খিচুড়ি)', 'Khichuri with meat, kabab and fresh salad.', 160, '/food-images/special-lunch-platter.jpg'
FROM categories c WHERE c.category_name = 'Lunch'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Special Khichuri Platter (স্পেশাল খিচুড়ি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Samosa & Singara Platter (সমুচা-সিঙ্গারা)', 'A sharing platter of crispy evening snacks.', 80, '/food-images/samosa-snacks.jpg'
FROM categories c WHERE c.category_name = 'Snacks'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Samosa & Singara Platter (সমুচা-সিঙ্গারা)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Chowmein (চাওমিন)', 'Stir-fried noodles with vegetables and sauce.', 80, '/food-images/chowmein.jpg'
FROM categories c WHERE c.category_name = 'Snacks'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Chowmein (চাওমিন)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Fried Chicken Party Box (পার্টি বক্স)', 'Fried chicken, fries, pizza and burger to share.', 450, '/food-images/fried-chicken-fries.jpg'
FROM categories c WHERE c.category_name = 'Snacks'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Fried Chicken Party Box (পার্টি বক্স)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Suji Halwa (সুজির হালুয়া)', 'Sweet semolina squares topped with nuts.', 30, '/food-images/suji-halwa.jpg'
FROM categories c WHERE c.category_name = 'Desserts'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Suji Halwa (সুজির হালুয়া)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Caramel Pudding (ক্যারামেল পুডিং)', 'Silky egg pudding with caramel syrup.', 50, '/food-images/caramel-pudding.jpg'
FROM categories c WHERE c.category_name = 'Desserts'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Caramel Pudding (ক্যারামেল পুডিং)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Ice Cream (আইসক্রিম)', 'Three scoops of chilled ice cream.', 70, '/food-images/ice-cream.jpg'
FROM categories c WHERE c.category_name = 'Desserts'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Ice Cream (আইসক্রিম)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Assorted Pastry (পেস্ট্রি)', 'A mixed box of bakery sweets and cakes.', 180, '/food-images/assorted-pastry.jpg'
FROM categories c WHERE c.category_name = 'Desserts'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Assorted Pastry (পেস্ট্রি)');

INSERT INTO food_items (category_id, food_name, description, price, image)
SELECT c.category_id, 'Fresh Juice (ফলের জুস)', 'Seasonal fruit juice, made to order.', 60, '/food-images/fresh-juice.jpg'
FROM categories c WHERE c.category_name = 'Drinks'
  AND NOT EXISTS (SELECT 1 FROM food_items WHERE food_name = 'Fresh Juice (ফলের জুস)');
