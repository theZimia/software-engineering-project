-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 24, 2026 at 06:53 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `foodiego_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `category_id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`category_id`, `category_name`, `description`, `image`) VALUES
(1, 'Breakfast', 'Morning items like paratha, egg and khichuri', 'Category_img/Breakfast/breakfast-card.jpg'),
(2, 'Lunch', 'Rice items like fried rice, polao and khichuri', 'Category_img/Lunch/lunch-card.jpg'),
(3, 'Snacks', 'Singara, samosa, sandwich and burger', 'Category_img/Snacks/snacks-card.jpg'),
(4, 'Desserts', 'Cake and ice cream', 'Category_img/Desserts/desserts-card.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `food_items`
--

CREATE TABLE `food_items` (
  `food_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `food_name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `availability` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `order_number` varchar(30) NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `order_status` enum('pending','accepted','rejected','preparing','ready_for_pickup','completed','canceled') DEFAULT 'pending',
  `payment_status` enum('unpaid','paid') DEFAULT 'unpaid',
  `pickup_time` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `user_id`, `order_number`, `total_amount`, `order_status`, `payment_status`, `pickup_time`, `created_at`) VALUES
(1, 5, 'FG-20261224-0001', 30.00, 'completed', 'paid', NULL, '2026-12-24 14:13:32'),
(2, 5, 'FG-20261224-0002', 30.00, 'completed', 'paid', NULL, '2026-12-24 14:13:48'),
(3, 5, 'FG-20261224-0003', 140.00, 'completed', 'paid', NULL, '2026-12-24 14:16:26'),
(4, 6, 'FG-20261224-0004', 230.00, 'completed', 'paid', NULL, '2026-12-24 14:34:12');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `order_item_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `food_id` int(11) DEFAULT NULL,
  `food_name` varchar(150) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`order_item_id`, `order_id`, `food_id`, `food_name`, `quantity`, `unit_price`, `subtotal`) VALUES
(1, 1, NULL, 'Dal', 1, 30.00, 30.00),
(2, 2, NULL, 'Paratha', 1, 30.00, 30.00),
(3, 3, NULL, 'Dal', 1, 30.00, 30.00),
(4, 3, NULL, 'Egg Fry', 1, 30.00, 30.00),
(5, 3, NULL, 'Khichuri', 1, 80.00, 80.00),
(6, 4, NULL, 'Egg Fry', 1, 30.00, 30.00),
(7, 4, NULL, 'Paratha', 3, 30.00, 90.00),
(8, 4, NULL, 'Dal', 1, 30.00, 30.00),
(9, 4, NULL, 'Khichuri', 1, 80.00, 80.00);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `student_id` varchar(9) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','customer') NOT NULL DEFAULT 'customer'
) ;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `phone`, `student_id`, `password_hash`, `role`) VALUES
(1, 'Tamanna Ahmed Tasin', '241400033@easternuni.edu.bd', NULL, '241400033', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin'),
(2, 'Ahmed Musa Al Galib', '241400046@easternuni.edu.bd', NULL, '241400046', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin'),
(3, 'Umme Salma Zimia', '241400055@easternuni.edu.bd', NULL, '241400055', '$2b$10$HQ1TtxK1lmH6QWFfpwxJs.B4wXycLErwfzuj2db23Q2G5YGAoWtOO', 'admin'),
(4, 'Test Student', '241400010@easternuni.edu.bd', NULL, '241400010', '$2b$10$MlW3zsF0YdEceLrH1m/1/u0sMsx4hrf68/MzWS86s6SI85AA3NpDu', 'customer'),
(5, 'Mehedi Hasan', '241400054@easternuni.edu.bd', NULL, '241400054', '$2b$10$f3h22oIqIBlWmUDkTH.OZumeREQBiINSlU7oI7biEmhtq3mg83ju6', 'customer'),
(6, 'shoaib', '241400018@easternuni.edu.bd', NULL, '241400018', '$2b$10$45AR4mKObxmIKyTU.RaXheRTND0aRoYDq3y4KZG0BuSUBBae2rMIu', 'customer');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`category_id`),
  ADD UNIQUE KEY `category_name` (`category_name`);

--
-- Indexes for table `food_items`
--
ALTER TABLE `food_items`
  ADD PRIMARY KEY (`food_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`order_item_id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `food_id` (`food_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `student_id` (`student_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `food_items`
--
ALTER TABLE `food_items`
  MODIFY `food_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `order_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `food_items`
--
ALTER TABLE `food_items`
  ADD CONSTRAINT `food_items_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`);

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`food_id`) REFERENCES `food_items` (`food_id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
