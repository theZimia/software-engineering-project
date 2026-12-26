-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 26, 2026 at 10:40 AM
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
(4, 'Desserts', 'Cake and ice cream', 'Category_img/Desserts/desserts-card.jpg'),
(5, 'Drinks', 'Fresh juice and cold drinks', 'Category_img/Drinks/drinks-card.jpg');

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

--
-- Dumping data for table `food_items`
--

INSERT INTO `food_items` (`food_id`, `category_id`, `food_name`, `description`, `price`, `image`, `availability`) VALUES
(16, 1, 'পরোটা', '', 30.00, 'Category_img/Breakfast/porota.jpg', 1),
(17, 1, 'লুচি আলুর দম', '', 80.00, 'Category_img/Breakfast/luchi-alur-dom.jpg', 1),
(18, 1, 'পুরি সবজি', '', 60.00, 'Category_img/Breakfast/puri-sobji.jpg', 1),
(19, 1, 'খিচুড়ি', '', 90.00, 'Category_img/Breakfast/khichuri-item.jpg', 1),
(20, 1, 'ভুনা খিচুড়ি', '', 140.00, 'Category_img/Breakfast/bhuna-khichuri-item.jpg', 1),
(21, 1, 'ছোলা ভুনা', '', 70.00, 'Category_img/Breakfast/chola-bhuna-item.jpg', 1),
(22, 1, 'সুজির হালুয়া', '', 50.00, 'Category_img/Breakfast/sujir-halua.jpg', 1),
(23, 1, 'সেমাই', '', 60.00, 'Category_img/Breakfast/semai-item.jpg', 1),
(24, 1, 'রুটি অমলেট', '', 70.00, 'Category_img/Breakfast/ruti-omelette.jpg', 1),
(25, 1, 'ডিম পরোটা', '', 80.00, 'Category_img/Breakfast/dim-porota.jpg', 1),
(26, 1, 'ডাল পুরি', '', 40.00, 'Category_img/Breakfast/dal-puri.jpg', 1),
(27, 1, 'আলু পরোটা', '', 70.00, 'Category_img/Breakfast/alu-porota.jpg', 1),
(28, 1, 'সবজি খিচুড়ি', '', 100.00, 'Category_img/Breakfast/sobji-khichuri-item.jpg', 1),
(29, 1, 'পান্তা ভাত', '', 80.00, 'Category_img/Breakfast/panta-bhat.jpg', 1),
(30, 1, 'ভর্তা ভাত', '', 100.00, 'Category_img/Breakfast/bharta-bhat.jpg', 1),
(31, 1, 'লুচি ছোলার ডাল', '', 90.00, 'Category_img/Breakfast/luchi-cholar-dal.jpg', 1),
(32, 1, 'কচুরি', '', 50.00, 'Category_img/Breakfast/kochuri.jpg', 1),
(33, 1, 'চিড়ার পোলাও', '', 70.00, 'Category_img/Breakfast/chirar-polao.jpg', 1),
(34, 1, 'সাবুদানা খিচুড়ি', '', 90.00, 'Category_img/Breakfast/sabudana-khichuri-item.jpg', 1),
(35, 1, 'চিকেন স্যুপ', '', 120.00, 'Category_img/Breakfast/chicken-soup-item.jpg', 1),
(36, 2, 'কাচ্চি বিরিয়ানি', '', 350.00, 'Category_img/Lunch/mutton-biryani.jpg', 1),
(37, 2, 'মোরগ পোলাও', '', 280.00, 'Category_img/Lunch/polao-with-meat.jpg', 1),
(38, 2, 'গরুর তেহারি', '', 260.00, 'Category_img/Lunch/beef-tehari.jpg', 1),
(39, 2, 'চিকেন বিরিয়ানি', '', 240.00, 'Category_img/Lunch/chicken-biryani.jpg', 1),
(40, 2, 'খাসির বিরিয়ানি', '', 380.00, 'Category_img/Lunch/special_lunch.jpg', 1),
(41, 2, 'ইলিশ পোলাও', '', 420.00, 'Category_img/Lunch/fish-curry-rice.jpg', 1),
(42, 2, 'সরষে ইলিশ ভাত', '', 450.00, 'Category_img/Lunch/lunch.jpg', 1),
(43, 2, 'রুই মাছের ঝোল ভাত', '', 220.00, 'Category_img/Lunch/white-rice-with-meat.jpg', 1),
(44, 2, 'কাতলা কালিয়া ভাত', '', 280.00, 'Category_img/Lunch/mixed-fried-rice.jpg', 1),
(45, 2, 'চিংড়ি মালাইকারি ভাত', '', 380.00, 'Category_img/Lunch/prawn-fried-rice.jpg', 1),
(46, 2, 'গরু ভুনা ভাত', '', 300.00, 'Category_img/Lunch/beef-curry-rice.jpg', 1),
(47, 2, 'চিকেন রোস্ট পোলাও', '', 300.00, 'Category_img/Lunch/chicken-roast-polao.jpg', 1),
(48, 2, 'খাসির রেজালা ভাত', '', 360.00, 'Category_img/Lunch/special-lunch-platter.jpg', 1),
(49, 2, 'হাঁস ভুনা ভাত', '', 340.00, 'Category_img/Lunch/chicken-curry-rice.jpg', 1),
(50, 2, 'ভর্তা প্ল্যাটার ভাত', '', 180.00, 'Category_img/Lunch/vegetable-rice.jpg', 1),
(51, 2, 'শাক ভাজি ভাত', '', 120.00, 'Category_img/Lunch/fried-rice.jpg', 1),
(52, 2, 'ডাল ভাত ডিম ভাজি', '', 130.00, 'Category_img/Lunch/egg-curry-rice.jpg', 1),
(53, 2, 'গরুর খিচুড়ি', '', 260.00, 'Category_img/Lunch/beef-khichuri.jpg', 1),
(54, 2, 'চিকেন খিচুড়ি', '', 220.00, 'Category_img/Lunch/chicken-khichuri.jpg', 1),
(55, 2, 'পোলাও মাংস', '', 320.00, 'Category_img/Lunch/khichuri-with-meat.jpg', 1),
(56, 3, 'সিঙ্গারা', '', 20.00, 'Category_img/Snacks/singara.jpg', 1),
(57, 3, 'সমুচা', '', 20.00, 'Category_img/Snacks/samosa.jpg', 1),
(58, 3, 'ডাল পুরি', '', 30.00, 'Category_img/Snacks/vegetable-roll.jpg', 1),
(59, 3, 'আলুর চপ', '', 20.00, 'Category_img/Snacks/nuggets.jpg', 1),
(60, 3, 'বেগুনি', '', 20.00, 'Category_img/Snacks/snacks1.jpg', 1),
(61, 3, 'পেঁয়াজু', '', 20.00, 'Category_img/Snacks/snacks2.jpg', 1),
(62, 3, 'ফুচকা', '', 60.00, 'Category_img/Snacks/fuchka.jpg', 1),
(63, 3, 'চটপটি', '', 70.00, 'Category_img/Snacks/chotpoti.jpg', 1),
(64, 3, 'ঝালমুড়ি', '', 40.00, 'Category_img/Snacks/jhalmuri.jpg', 1),
(65, 3, 'মোগলাই পরোটা', '', 120.00, 'Category_img/Snacks/sandwich.jpg', 1),
(66, 3, 'চিকেন রোল', '', 90.00, 'Category_img/Snacks/chicken-roll.jpg', 1),
(67, 3, 'ডিম রোল', '', 70.00, 'Category_img/Snacks/egg-roll.jpg', 1),
(68, 3, 'বার্গার', '', 150.00, 'Category_img/Snacks/burger.jpg', 1),
(69, 3, 'শামি কাবাব', '', 60.00, 'Category_img/Snacks/snacks3.jpg', 1),
(70, 3, 'শিক কাবাব', '', 120.00, 'Category_img/Snacks/chicken-wings.jpg', 1),
(71, 3, 'চিকেন ফ্রাই', '', 150.00, 'Category_img/Snacks/chicken-fry.jpg', 1),
(72, 3, 'চিপস', '', 50.00, 'Category_img/Snacks/french-fries.jpg', 1),
(73, 3, 'মোমো', '', 120.00, 'Category_img/Snacks/chowmein.jpg', 1),
(74, 3, 'চিতই পিঠা', '', 40.00, 'Category_img/Snacks/noodles.jpg', 1),
(75, 3, 'ভাপা পিঠা', '', 50.00, 'Category_img/Snacks/pizza-slice.jpg', 1),
(76, 4, 'রসগোল্লা', '', 40.00, 'Category_img/Desserts/roshogolla.jpg', 1),
(77, 4, 'চমচম', '', 50.00, 'Category_img/Desserts/chomchom.jpg', 1),
(78, 4, 'মিষ্টি দই', '', 70.00, 'Category_img/Desserts/mishti-doi.jpg', 1),
(79, 4, 'জিলাপি', '', 40.00, 'Category_img/Desserts/jilapi.jpg', 1),
(80, 4, 'লাড্ডু', '', 40.00, 'Category_img/Desserts/laddu.jpg', 1),
(81, 4, 'ক্ষীর', '', 80.00, 'Category_img/Desserts/kheer.jpg', 1),
(82, 4, 'পায়েস', '', 90.00, 'Category_img/Desserts/pudding.jpg', 1),
(83, 4, 'ফালুদা', '', 150.00, 'Category_img/Desserts/falooda.jpg', 1),
(84, 4, 'কুলফি', '', 80.00, 'Category_img/Desserts/ice-cream.jpg', 1),
(85, 4, 'সন্দেশ', '', 50.00, 'Category_img/Desserts/sweet-yogurt.jpg', 1),
(86, 4, 'কালোজাম', '', 50.00, 'Category_img/Desserts/brownie.jpg', 1),
(87, 4, 'ল্যাংচা', '', 50.00, 'Category_img/Desserts/donut.jpg', 1),
(88, 4, 'পান্তুয়া', '', 50.00, 'Category_img/Desserts/cake.jpg', 1),
(89, 4, 'বালুশাই', '', 40.00, 'Category_img/Desserts/pastry.jpg', 1),
(90, 4, 'পাটিসাপটা', '', 70.00, 'Category_img/Desserts/custard.jpg', 1),
(91, 4, 'মালপোয়া', '', 60.00, 'Category_img/Desserts/caramel-pudding.jpg', 1),
(92, 4, 'দুধ পুলি', '', 80.00, 'Category_img/Desserts/Desserts_pudding.jpg', 1),
(93, 4, 'নকশি পিঠা', '', 60.00, 'Category_img/Desserts/cheesecake.jpg', 1),
(94, 4, 'শাহি টুকরা', '', 100.00, 'Category_img/Desserts/chocolate-cake.jpg', 1),
(95, 4, 'ফিরনি', '', 90.00, 'Category_img/Desserts/vanilla-cake.jpg', 1),
(96, 4, 'orange juice', NULL, 20.00, '/uploads/c8a5f15e1bbf93375882079dc4bacce7.jpg', 1);

INSERT INTO `food_items` (`food_id`, `category_id`, `food_name`, `description`, `price`, `image`, `availability`) VALUES
(97, 5, 'Fresh Juice (ফলের জুস)', 'Seasonal fruit juice, made to order.', 60.00, '/food-images/fresh-juice.jpg', 1);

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
(5, 7, 'FG-20261226-0005', 150.00, 'completed', 'paid', NULL, '2026-12-26 04:12:27'),
(6, 8, 'FG-20261226-0006', 120.00, 'completed', 'paid', NULL, '2026-12-26 04:22:04'),
(7, 7, 'FG-20261226-0007', 420.00, 'completed', 'paid', NULL, '2026-12-26 04:36:15'),
(8, 5, 'FG-20261226-0008', 210.00, 'completed', 'paid', NULL, '2026-12-26 09:14:41');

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
(10, 5, 32, 'কচুরি', 3, 50.00, 150.00),
(11, 6, 32, 'কচুরি', 1, 50.00, 50.00),
(12, 6, 27, 'আলু পরোটা', 1, 70.00, 70.00),
(13, 7, 41, 'ইলিশ পোলাও', 1, 420.00, 420.00),
(14, 8, 27, 'আলু পরোটা', 3, 70.00, 210.00);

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
(6, 'shoaib', '241400018@easternuni.edu.bd', NULL, '241400018', '$2b$10$45AR4mKObxmIKyTU.RaXheRTND0aRoYDq3y4KZG0BuSUBBae2rMIu', 'customer'),
(7, 'Salma Khatun', '241400011@easternuni.edu.bd', NULL, '241400011', '$2b$10$cWWTodWXMDKd5O2YOMBQeeEMu9FGVKiyr/eYTqBlUGpoe6Y6DE6fq', 'customer'),
(8, 'korim', '241400022@easternuni.edu.bd', NULL, '241400022', '$2b$10$W.D9p97jxbsYCRvn/lEFAeTyTRw9wZ8Gvfs2AIysgqxOdtbZUf//6', 'customer');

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
  MODIFY `food_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `order_item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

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
