-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: mysql5036.site4now.net
-- Generation Time: Feb 12, 2026 at 02:29 AM
-- Server version: 5.6.26
-- PHP Version: 8.3.8

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_a26f8d_grocery`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('super_admin','admin','customer','vendor') DEFAULT 'customer',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
(1, 'Super Admin', 'admin@gmail.com', '$2b$10$uZmpSm.kF3SHwU/E8LvHjuuRCoOts54GlaRzpS0cV.LHfiA2r37l2', 'admin', '2025-12-09 10:33:12', '2025-12-09 10:33:12'),
(2, 'Admin', 'admin@vasmi.com', '$2b$10$r7zeLjPgWF.UjroO8wSIPu57fMOH63oT/0HCUKxyEIjCRaJBxX0q.', 'admin', '2026-02-12 06:01:08', '2026-02-12 06:01:08');

-- --------------------------------------------------------

--
-- Table structure for table `admin_notifications`
--

CREATE TABLE `admin_notifications` (
  `id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL DEFAULT '1',
  `type` enum('order','return','system','user') NOT NULL,
  `message` text NOT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data` text
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `admin_notifications`
--

INSERT INTO `admin_notifications` (`id`, `admin_id`, `type`, `message`, `reference_id`, `is_read`, `created_at`, `data`) VALUES
(1, 1, 'order', 'Order #9 status updated to delivered', 9, 0, '2026-01-05 05:22:16', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"shipped\",\"new_status\":\"delivered\",\"total_amount\":\"119.79\"}'),
(2, 1, 'order', 'Order #9 status updated to pending', 9, 0, '2026-01-05 05:22:41', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"delivered\",\"new_status\":\"pending\",\"total_amount\":\"119.79\"}'),
(3, 1, 'order', 'Order #9 status updated to delivered', 9, 0, '2026-01-05 05:23:26', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"pending\",\"new_status\":\"delivered\",\"total_amount\":\"119.79\"}'),
(4, 1, 'order', 'Order #9 status updated to confirmed', 9, 0, '2026-01-05 06:03:34', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"ready_to_ship\",\"new_status\":\"confirmed\",\"total_amount\":\"119.79\"}'),
(5, 1, 'order', 'Order #9 status updated to confirmed', 9, 0, '2026-01-05 06:08:41', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"ready_to_ship\",\"new_status\":\"confirmed\",\"total_amount\":\"119.79\"}'),
(6, 1, 'order', 'Order #9 status updated to packed', 9, 0, '2026-01-05 06:12:39', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"ready_to_ship\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(7, 1, 'order', 'Order #9 status updated to packed', 9, 0, '2026-01-05 06:15:38', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"ready_to_ship\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(8, 1, 'order', 'Order #9 status updated to delivered', 9, 0, '2026-01-05 06:15:57', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"packed\",\"new_status\":\"delivered\",\"total_amount\":\"119.79\"}'),
(9, 1, 'order', 'Order #9 status updated to shipped', 9, 0, '2026-01-05 06:16:22', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"delivered\",\"new_status\":\"shipped\",\"total_amount\":\"119.79\"}'),
(10, 1, 'order', 'Order #9 status updated to packed', 9, 0, '2026-01-05 06:43:21', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"shipped\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(11, 1, 'order', 'Order #9 status updated to delivered', 9, 0, '2026-01-05 06:43:37', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"packed\",\"new_status\":\"delivered\",\"total_amount\":\"119.79\"}'),
(12, 1, 'order', 'Order #9 status updated to packed', 9, 0, '2026-01-05 06:47:18', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"out_for_delivery\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(13, 1, 'order', 'Order #9 status updated to delivered', 9, 0, '2026-01-05 06:48:50', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"packed\",\"new_status\":\"delivered\",\"total_amount\":\"119.79\"}'),
(14, 1, 'order', 'Order #9 status updated to packed', 9, 0, '2026-01-05 06:52:27', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"9\",\"old_status\":\"delivered\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(15, 1, 'order', 'Order #8 status updated to shipped', 8, 0, '2026-01-05 06:52:50', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"8\",\"old_status\":\"delivered\",\"new_status\":\"shipped\",\"total_amount\":\"411.78\"}'),
(16, 1, 'order', 'Order #7 status updated to packed', 7, 0, '2026-01-05 06:53:45', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"7\",\"old_status\":\"delivered\",\"new_status\":\"packed\",\"total_amount\":\"119.79\"}'),
(17, 1, 'order', 'Order #5 status updated to cancelled', 5, 0, '2026-01-05 06:54:02', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"5\",\"old_status\":\"delivered\",\"new_status\":\"cancelled\",\"total_amount\":\"411.78\"}'),
(18, 1, 'order', 'Order #6 status updated to confirmed', 6, 0, '2026-01-05 07:10:57', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"6\",\"old_status\":\"delivered\",\"new_status\":\"confirmed\",\"total_amount\":\"199.60\"}'),
(19, 1, 'order', 'Order #7 status updated to shipped', 7, 0, '2026-01-05 07:11:54', '{\"customer_name\":\"Laveti Madhavi Latha\",\"order_id\":\"7\",\"old_status\":\"ready_to_ship\",\"new_status\":\"shipped\",\"total_amount\":\"119.79\"}');

-- --------------------------------------------------------

--
-- Table structure for table `contact`
--

CREATE TABLE `contact` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `inquiry_type` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `deal_products`
--

CREATE TABLE `deal_products` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `category` varchar(100) NOT NULL,
  `description` text,
  `product_images` longtext,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `discount` decimal(5,2) DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `deal_products`
--

INSERT INTO `deal_products` (`id`, `name`, `price`, `category`, `description`, `product_images`, `is_featured`, `created_at`) VALUES
(1, 'Apples', 200.00, '1', 'Enjoy the natural sweetness and crunch of fresh, organic apples', '[\"1765784319722-582646434-apple.avif\"]', 1, '2025-12-15 07:38:42'),
(2, 'Cakes', 250.00, '3', 'Indulge in the rich, delightful taste of freshly baked cakes.', '[\"1765784471315-443171199-cakes.jpeg\"]', 0, '2025-12-15 07:41:13'),
(3, 'Beverages', 150.00, '4', 'Discover a wide range of refreshing beverages to keep you energized and hydrated.', '[\"1765784525360-869804171-beverages.jpeg\"]', 0, '2025-12-15 07:42:09');

-- --------------------------------------------------------

--
-- Table structure for table `delivery_weight_slabs`
--

CREATE TABLE `delivery_weight_slabs` (
  `id` int(11) NOT NULL,
  `min_weight` decimal(10,2) DEFAULT NULL,
  `max_weight` decimal(10,2) DEFAULT NULL,
  `charge` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `delivery_zones`
--

CREATE TABLE `delivery_zones` (
  `id` int(11) NOT NULL,
  `zone_name` enum('local','regional','national') NOT NULL,
  `base_charge` decimal(10,2) NOT NULL,
  `min_order_free` decimal(10,2) DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `hero_carousel`
--

CREATE TABLE `hero_carousel` (
  `id` int(11) NOT NULL,
  `image` varchar(255) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `subtitle` text,
  `tag` varchar(100) DEFAULT NULL,
  `button_text` varchar(50) DEFAULT 'Order Now',
  `link` varchar(255) DEFAULT '/products',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `hero_carousel`
--

INSERT INTO `hero_carousel` (`id`, `image`, `title`, `subtitle`, `tag`, `button_text`, `link`, `status`, `created_at`, `updated_at`) VALUES
(1, '1770876617105-411197540-delivery_healthy_food_healthy_vegan_vegetarian_food_paper_bag_1302875_30664.jpg', '', '', '', 'Order Now', '/products', 'active', '2026-02-12 06:10:16', '2026-02-12 06:10:16');

-- --------------------------------------------------------

--
-- Table structure for table `newsletter_subscribers`
--

CREATE TABLE `newsletter_subscribers` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `subscribed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('active','unsubscribed') DEFAULT 'active',
  `verification_token` varchar(255) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `newsletter_subscribers`
--

INSERT INTO `newsletter_subscribers` (`id`, `email`, `subscribed_at`, `status`, `verification_token`, `is_verified`) VALUES
(1, 'lavetimadhavilatha19@gmail.com', '2025-12-13 10:24:42', 'active', NULL, 0),
(2, 'mamatamadi3@gmail.com', '2025-12-16 06:37:19', 'active', NULL, 0),
(3, 'premsai688@gmail.com', '2025-12-16 06:41:45', 'active', NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `order_tax_breakdown`
--

CREATE TABLE `order_tax_breakdown` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `tax_name` varchar(100) NOT NULL,
  `rate` decimal(5,2) NOT NULL,
  `taxable_amount` decimal(10,2) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `otps`
--

CREATE TABLE `otps` (
  `id` int(11) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `otp` varchar(10) DEFAULT NULL,
  `purpose` varchar(20) DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `poojaorder_items`
--

CREATE TABLE `poojaorder_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `product_type` enum('regular','deal') DEFAULT 'regular',
  `original_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `product_discount` decimal(10,2) DEFAULT '0.00',
  `coupon_discount` decimal(10,2) DEFAULT '0.00',
  `tax_amount` decimal(10,2) DEFAULT '0.00',
  `tax_rate` decimal(5,2) DEFAULT '0.00',
  `tax_name` varchar(50) DEFAULT NULL,
  `item_subtotal` decimal(10,2) DEFAULT '0.00',
  `item_subtotal_after_coupon` decimal(10,2) DEFAULT '0.00',
  `item_total_with_tax` decimal(10,2) DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `poojaorder_items`
--

INSERT INTO `poojaorder_items` (`id`, `order_id`, `product_id`, `quantity`, `price`, `product_type`, `original_price`, `product_discount`, `coupon_discount`, `tax_amount`, `tax_rate`, `tax_name`, `item_subtotal`, `item_subtotal_after_coupon`, `item_total_with_tax`, `created_at`) VALUES
(1, 1, 1, 1, 300.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-23 09:19:13'),
(2, 2, 2, 1, 100.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-23 09:19:13'),
(3, 3, 1, 1, 150.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-23 09:19:13'),
(4, 3, 3, 2, 350.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-23 09:19:13'),
(5, 4, 3, 1, 350.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-24 07:26:30'),
(6, 4, 1, 1, 150.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-24 07:26:30'),
(7, 5, 3, 1, 350.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-27 05:10:47'),
(8, 6, 1, 1, 150.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-29 12:41:54'),
(9, 7, 4, 1, 79.99, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-31 06:50:53'),
(10, 8, 3, 1, 350.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2025-12-31 06:53:02'),
(11, 9, 4, 1, 79.99, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2026-01-03 10:57:40'),
(12, 10, 2, 1, 100.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2026-01-05 10:11:08'),
(13, 11, 1, 1, 150.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2026-01-05 10:39:06'),
(14, 13, 1, 1, 150.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2026-01-06 06:39:44'),
(15, 13, 3, 1, 350.00, 'regular', 0.00, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, 0.00, 0.00, '2026-01-06 06:39:44'),
(16, 14, 4, 1, 75.99, 'regular', 79.99, 4.00, 0.00, 3.80, 5.00, 'GST', 75.99, 75.99, 79.79, '2026-01-06 06:54:16'),
(17, 15, 2, 1, 90.00, 'regular', 100.00, 10.00, 0.00, 4.50, 5.00, 'GST', 90.00, 90.00, 94.50, '2026-01-06 10:05:45'),
(18, 16, 2, 1, 90.00, 'regular', 100.00, 10.00, 0.00, 4.50, 5.00, 'GST', 90.00, 90.00, 94.50, '2026-02-10 11:28:31');

-- --------------------------------------------------------

--
-- Table structure for table `poojaorder_returns`
--

CREATE TABLE `poojaorder_returns` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `reason` varchar(255) NOT NULL,
  `item_condition` enum('Unopened','Opened','Used') NOT NULL,
  `details` text,
  `images` longtext,
  `refund_method` enum('Original','Wallet') NOT NULL,
  `pickup_date` date DEFAULT NULL,
  `pickup_slot` varchar(50) DEFAULT NULL,
  `return_status` enum('Pending','Approved','Rejected','Completed') DEFAULT 'Pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `poojaorder_returns`
--

INSERT INTO `poojaorder_returns` (`id`, `order_id`, `user_id`, `reason`, `item_condition`, `details`, `images`, `refund_method`, `pickup_date`, `pickup_slot`, `return_status`, `created_at`) VALUES
(1, 2, 1, 'Didn\'t like the quality', 'Opened', '', '[\"beauty.jpeg\"]', 'Wallet', '2025-12-20', '12 PM - 3 PM', 'Pending', '2025-12-13 10:10:32');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_addresses`
--

CREATE TABLE `pooja_addresses` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `city` varchar(100) NOT NULL,
  `pincode` varchar(10) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_addresses`
--

INSERT INTO `pooja_addresses` (`id`, `user_id`, `full_name`, `phone`, `address`, `city`, `pincode`, `created_at`) VALUES
(1, 1, 'Madhu', '8367663572', 'srikakulam', 'Visakhapatnam', '532407', '2025-12-11 10:10:12'),
(2, 2, 'Laveti Madhavi Latha', '8121562750', 'House Number:36-99-184 RamjeeEstate, kancharapalam visakhapatnam 530008', 'Visakhapatnam', '530008', '2025-12-24 07:21:55'),
(3, 5, 'sarath', '9874563210', 'ss', 's', '761210', '2026-02-10 11:26:14');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_brands`
--

CREATE TABLE `pooja_brands` (
  `brand_id` int(11) NOT NULL,
  `brand_name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_brands`
--

INSERT INTO `pooja_brands` (`brand_id`, `brand_name`, `created_at`) VALUES
(1, 'Vegetables&Fruits', '2025-12-10 12:15:55'),
(2, 'Foodgrains &Oils Masalas', '2025-12-16 10:23:07'),
(3, 'Cakes & Dairy', '2025-12-16 10:23:20');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_cart`
--

CREATE TABLE `pooja_cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_type` enum('regular','deal') NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT '1',
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_cart`
--

INSERT INTO `pooja_cart` (`id`, `user_id`, `product_id`, `product_type`, `quantity`, `added_at`) VALUES
(42, 1, 1, 'regular', 1, '2025-12-22 12:27:53'),
(44, 1, 3, 'regular', 2, '2025-12-22 12:28:15');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_categories`
--

CREATE TABLE `pooja_categories` (
  `category_id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `slug` varchar(100) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `status` enum('available','not_available') DEFAULT 'available'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_categories`
--

INSERT INTO `pooja_categories` (`category_id`, `category_name`, `slug`, `image`, `status`) VALUES
(1, 'Fruits&Vegetables', 'Fruits&Vegetables', '1768285094258-241359924-apple1.jpg', 'available'),
(2, 'Foodgrains oil&Masala', 'Foodgrains oil&Masala', '1765350093707-49607634-Foodgrains.jpeg', 'available'),
(3, 'Cakes&Dairy', 'Cakes&Dairy', '1765350645846-954760648-cakes.jpeg', 'available'),
(4, 'Beverages', 'Beverages', '1765350686389-923967848-beverages.jpeg', 'available'),
(5, 'Eggs Meat&Fish', 'Eggs Meat&Fish', '1765351610552-690311391-eggsmeat.jpg', 'available'),
(6, 'Snacks', 'Snacks', '1765351630488-754397823-snacks.jpeg', 'available'),
(7, 'Cleaning & Household', 'Cleaning & Household', '1765352136730-988234943-household.jpeg', 'available'),
(8, 'Beauty & Hygiene', 'Beauty & Hygiene', '1765352188349-994441362-beauty.jpeg', 'available');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_discounts`
--

CREATE TABLE `pooja_discounts` (
  `id` int(11) NOT NULL,
  `code` varchar(50) NOT NULL,
  `type` enum('percentage','fixed') NOT NULL,
  `value` decimal(10,2) NOT NULL,
  `min_purchase` decimal(10,2) DEFAULT '0.00',
  `expires_at` datetime NOT NULL,
  `status` enum('active','expired') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_discounts`
--

INSERT INTO `pooja_discounts` (`id`, `code`, `type`, `value`, `min_purchase`, `expires_at`, `status`, `created_at`) VALUES
(1, 'Save10', 'percentage', 10.00, 299.98, '2026-01-31 04:44:00', 'active', '2025-12-11 10:14:20');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_orders`
--

CREATE TABLE `pooja_orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `delivery_address_id` int(11) DEFAULT NULL,
  `total_amount` decimal(10,2) DEFAULT '0.00',
  `grand_total` decimal(10,2) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'pending',
  `order_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `payment_method` varchar(50) NOT NULL DEFAULT 'cod',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `delivery_charge` decimal(10,2) DEFAULT '0.00',
  `estimated_delivery_days` int(11) DEFAULT NULL,
  `shipping_method_id` int(11) DEFAULT NULL,
  `shipping_cost` decimal(10,2) DEFAULT '0.00',
  `discount_amount` decimal(10,2) DEFAULT '0.00',
  `tax_amount` decimal(10,2) DEFAULT '0.00',
  `subtotal` decimal(10,2) DEFAULT '0.00',
  `coupon_code` varchar(50) DEFAULT NULL,
  `product_discount` decimal(10,2) DEFAULT '0.00',
  `shipping_method_name` varchar(100) DEFAULT NULL,
  `tracking_id` varchar(100) DEFAULT NULL,
  `estimated_delivery` date DEFAULT NULL,
  `delivery_date` date DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `carrier` varchar(50) DEFAULT NULL,
  `order_notes` text,
  `returned_at` datetime DEFAULT NULL,
  `next_status_update` datetime DEFAULT NULL,
  `confirmed_at` datetime DEFAULT NULL,
  `packed_at` datetime DEFAULT NULL,
  `ready_to_ship_at` datetime DEFAULT NULL,
  `shipped_at` datetime DEFAULT NULL,
  `delivered_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `out_for_delivery_at` datetime DEFAULT NULL,
  `is_manually_updated` tinyint(1) DEFAULT '0',
  `manually_updated_at` datetime DEFAULT NULL,
  `updated_by_admin` tinyint(1) DEFAULT '0',
  `last_admin_updated_at` datetime DEFAULT NULL,
  `shipping_amount` decimal(10,2) DEFAULT '0.00',
  `original_subtotal` decimal(10,2) DEFAULT '0.00',
  `subtotal_after_product_discount` decimal(10,2) DEFAULT '0.00',
  `subtotal_after_coupon` decimal(10,2) DEFAULT '0.00',
  `total_discount` decimal(10,2) DEFAULT '0.00'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_orders`
--

INSERT INTO `pooja_orders` (`id`, `user_id`, `delivery_address_id`, `total_amount`, `grand_total`, `status`, `order_date`, `payment_method`, `created_at`, `delivery_charge`, `estimated_delivery_days`, `shipping_method_id`, `shipping_cost`, `discount_amount`, `tax_amount`, `subtotal`, `coupon_code`, `product_discount`, `shipping_method_name`, `tracking_id`, `estimated_delivery`, `delivery_date`, `updated_at`, `carrier`, `order_notes`, `returned_at`, `next_status_update`, `confirmed_at`, `packed_at`, `ready_to_ship_at`, `shipped_at`, `delivered_at`, `cancelled_at`, `out_for_delivery_at`, `is_manually_updated`, `manually_updated_at`, `updated_by_admin`, `last_admin_updated_at`, `shipping_amount`, `original_subtotal`, `subtotal_after_product_discount`, `subtotal_after_coupon`, `total_discount`) VALUES
(1, 1, 1, 285.00, NULL, 'delivered', '2025-12-11 10:39:05', 'netbanking', '2025-12-11 10:39:05', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 06:46:43', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-04 22:46:43', NULL, '2026-01-04 22:43:34', 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(2, 1, 1, 105.00, NULL, 'delivered', '2025-12-11 10:47:20', 'netbanking', '2025-12-11 10:47:20', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2025-12-23 09:16:35', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(3, 1, 1, 963.17, NULL, 'delivered', '2025-12-20 06:36:40', 'netbanking', '2025-12-20 06:36:40', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2025-12-23 09:16:35', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(4, 2, 2, 538.24, NULL, 'delivered', '2025-12-24 07:26:29', 'netbanking', '2025-12-24 07:26:29', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 06:47:33', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-04 22:47:33', NULL, '2026-01-04 22:44:33', 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(5, 2, 2, 411.78, NULL, 'cancelled', '2025-12-27 05:10:46', 'netbanking', '2025-12-27 05:10:46', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 06:54:02', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-04 22:48:05', NULL, '2026-01-04 22:45:04', 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(6, 2, 2, 199.60, NULL, 'ready_to_ship', '2025-12-29 12:41:54', 'netbanking', '2025-12-29 12:41:54', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 07:13:02', NULL, NULL, NULL, NULL, NULL, '2026-01-04 23:11:47', '2026-01-04 23:13:02', NULL, '2026-01-04 22:48:36', NULL, '2026-01-04 22:45:36', 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(7, 2, 2, 119.79, NULL, 'packed', '2025-12-31 06:50:52', 'netbanking', '2025-12-31 06:50:52', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 09:40:38', NULL, NULL, NULL, NULL, NULL, '2026-01-05 01:40:38', '2026-01-04 22:56:03', NULL, '2026-01-04 23:15:11', NULL, '2026-01-04 23:14:39', 1, '2026-01-05 01:40:38', 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(8, 2, 2, 411.78, NULL, 'delivered', '2025-12-31 06:53:01', 'netbanking', '2025-12-31 06:53:01', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 06:55:39', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-04 22:55:39', NULL, '2026-01-04 22:55:07', 0, NULL, 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(9, 2, 2, 119.79, NULL, 'out_for_delivery', '2026-01-03 10:57:40', 'netbanking', '2026-01-03 10:57:40', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-05 09:41:04', NULL, NULL, NULL, NULL, '2026-01-05 01:38:50', '2026-01-05 01:37:57', '2026-01-05 01:39:28', '2026-01-05 01:40:03', '2026-01-04 22:49:39', NULL, '2026-01-05 01:41:04', 1, '2026-01-05 01:41:04', 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(10, 2, 2, 134.50, NULL, 'delivered', '2026-01-05 10:11:07', 'netbanking', '2026-01-05 10:11:07', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-06 07:12:18', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-05 23:12:18', NULL, NULL, 1, '2026-01-05 23:12:17', 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(11, 2, 2, 199.60, NULL, 'ready_to_ship', '2026-01-05 10:39:05', 'netbanking', '2026-01-05 10:39:05', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-06 07:12:03', NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-05 23:12:03', NULL, NULL, NULL, NULL, 1, '2026-01-05 23:12:03', 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(12, 2, 2, 411.78, 411.78, 'packed', '2026-01-06 06:02:43', 'netbanking', '2026-01-06 06:02:43', 40.00, 3, 7, 40.00, 0.00, 56.71, 315.07, NULL, 34.93, 'Standard Delivery', 'TRK17676793623984d4gn228z', '2026-01-09', NULL, '2026-01-06 08:48:28', NULL, '{\"tax_breakdown\":[],\"original_subtotal\":350,\"subtotal_after_product_discount\":315.07,\"subtotal_after_coupon\":315.07,\"total_product_discount\":34.93,\"total_coupon_discount\":0,\"total_tax\":56.712599999999995,\"shipping_cost\":40,\"final_total\":411.7826,\"item_count\":1,\"calculations\":{}}', NULL, NULL, '2026-01-05 23:11:45', '2026-01-06 00:48:28', NULL, NULL, NULL, NULL, NULL, 1, '2026-01-06 00:48:27', 0, NULL, 40.00, 0.00, 0.00, 0.00, 0.00),
(13, 2, 2, 571.38, NULL, 'out_for_delivery', '2026-01-06 06:39:44', 'netbanking', '2026-01-06 06:39:44', 0.00, NULL, NULL, 0.00, 0.00, 0.00, 0.00, NULL, 0.00, NULL, NULL, NULL, NULL, '2026-01-06 07:14:51', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-05 23:11:32', NULL, NULL, '2026-01-05 23:14:51', 1, '2026-01-05 23:14:51', 0, NULL, 0.00, 0.00, 0.00, 0.00, 0.00),
(14, 2, 2, 79.99, 119.79, 'shipped', '2026-01-06 06:54:16', 'netbanking', '2026-01-06 06:54:16', 40.00, 5, 7, 40.00, 0.00, 3.80, 75.99, NULL, 4.00, 'Standard Delivery', 'TRK-1767682455094MVNV', '2026-01-13', NULL, '2026-01-06 08:48:14', NULL, NULL, NULL, NULL, NULL, '2026-01-05 23:11:19', '2026-01-05 23:14:39', '2026-01-06 00:48:14', NULL, NULL, NULL, 1, '2026-01-06 00:48:13', 0, NULL, 40.00, 79.99, 75.99, 75.99, 0.00),
(15, 2, 2, 100.00, 134.50, 'packed', '2026-01-06 10:05:45', 'netbanking', '2026-01-06 10:05:45', 40.00, 5, 7, 40.00, 0.00, 4.50, 90.00, NULL, 10.00, 'Standard Delivery', 'TRK-1767693943826C1OH', '2026-01-13', NULL, '2026-01-06 10:07:05', NULL, NULL, NULL, NULL, NULL, '2026-01-06 02:07:05', NULL, NULL, NULL, NULL, NULL, 1, '2026-01-06 02:07:05', 0, NULL, 40.00, 100.00, 90.00, 90.00, 0.00),
(16, 5, 3, 100.00, 134.50, 'cancelled', '2026-02-10 11:28:30', 'netbanking', '2026-02-10 11:28:30', 40.00, 5, 7, 40.00, 0.00, 4.50, 90.00, NULL, 10.00, 'Standard Delivery', 'TRK-1770722911002S7IB', '2026-02-17', NULL, '2026-02-12 09:56:36', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-02-12 01:56:36', NULL, 1, '2026-02-12 01:56:36', 0, NULL, 40.00, 100.00, 90.00, 90.00, 0.00);

-- --------------------------------------------------------

--
-- Table structure for table `pooja_order_shipping`
--

CREATE TABLE `pooja_order_shipping` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `tracking_number` varchar(100) DEFAULT NULL,
  `carrier` varchar(50) DEFAULT NULL,
  `service` varchar(50) DEFAULT NULL,
  `weight` decimal(10,2) DEFAULT NULL,
  `dimensions` varchar(50) DEFAULT NULL,
  `estimated_delivery` date DEFAULT NULL,
  `actual_delivery` timestamp NULL DEFAULT NULL,
  `delivery_notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_order_shipping`
--

INSERT INTO `pooja_order_shipping` (`id`, `order_id`, `tracking_number`, `carrier`, `service`, `weight`, `dimensions`, `estimated_delivery`, `actual_delivery`, `delivery_notes`, `created_at`) VALUES
(1, 1, 'TRK17675901325831', 'Delhivery', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:15:35'),
(2, 1, 'TRK17675901339561', 'Delhivery', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:15:36'),
(3, 4, 'TRK17675901648714', 'BlueDart', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:16:07'),
(4, 4, 'TRK17675901660824', 'DTDC', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:16:08'),
(5, 5, 'TRK17675901970315', 'DTDC', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:16:39'),
(6, 5, 'TRK17675901982475', 'DTDC', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:16:40'),
(7, 6, 'TRK17675902291876', 'BlueDart', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:17:11'),
(8, 6, 'TRK17675902304006', 'BlueDart', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:17:13'),
(9, 7, 'TRK17675902615507', 'BlueDart', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:17:44'),
(10, 7, 'TRK17675902627537', 'Delhivery', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:17:45'),
(11, 9, 'TRK17675902939999', 'Delhivery', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:18:16'),
(12, 9, 'TRK17675902952159', 'Delhivery', NULL, NULL, NULL, '2026-01-07', NULL, NULL, '2026-01-05 05:18:17');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_order_status_history`
--

CREATE TABLE `pooja_order_status_history` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `status` varchar(50) DEFAULT NULL,
  `notes` text,
  `created_by` int(11) DEFAULT NULL,
  `is_manual` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_order_status_history`
--

INSERT INTO `pooja_order_status_history` (`id`, `order_id`, `status`, `notes`, `created_by`, `is_manual`, `created_at`) VALUES
(1, 9, 'packed', 'Manually updated from ready_to_ship to packed', 1, 1, '2026-01-05 09:37:58'),
(2, 9, 'confirmed', 'Manually updated from packed to confirmed', 1, 1, '2026-01-05 09:38:50'),
(3, 9, 'ready_to_ship', 'Manually updated from confirmed to ready_to_ship', 1, 1, '2026-01-05 09:39:28'),
(4, 9, 'shipped', 'Manually updated from ready_to_ship to shipped', 1, 1, '2026-01-05 09:40:03'),
(5, 7, 'packed', 'Manually updated from delivered to packed', 1, 1, '2026-01-05 09:40:39'),
(6, 9, 'out_for_delivery', 'Manually updated from shipped to out_for_delivery', 1, 1, '2026-01-05 09:41:05'),
(7, 10, 'confirmed', 'Automatically confirmed', 1, 0, '2026-01-05 10:12:34'),
(8, 10, 'packed', 'Automatically processing', 1, 0, '2026-01-05 10:13:21'),
(9, 10, 'packed', 'Automatically processing', 1, 0, '2026-01-05 10:13:47'),
(10, 11, 'confirmed', 'Automatically confirmed', 1, 0, '2026-01-05 10:40:32'),
(11, 11, 'packed', 'Automatically processing', 1, 0, '2026-01-05 10:41:21'),
(12, 11, 'packed', 'Automatically processing', 1, 0, '2026-01-05 10:41:48'),
(13, 12, 'confirmed', 'Automatically confirmed', 1, 0, '2026-01-06 06:03:32'),
(14, 12, 'packed', 'Automatically processing', 1, 0, '2026-01-06 06:04:19'),
(15, 12, 'packed', 'Automatically processing', 1, 0, '2026-01-06 06:04:47'),
(16, 13, 'confirmed', 'Automatically confirmed', 1, 0, '2026-01-06 06:40:32'),
(17, 13, 'packed', 'Automatically processing', 1, 0, '2026-01-06 06:41:19'),
(18, 13, 'packed', 'Automatically processing', 1, 0, '2026-01-06 06:41:47'),
(19, 14, 'confirmed', 'Automatically confirmed', 1, 0, '2026-01-06 06:55:33'),
(20, 14, 'packed', 'Automatically processing', 1, 0, '2026-01-06 06:56:48'),
(21, 12, 'ready to ship', 'Automatically ready to ship', 1, 0, '2026-01-06 06:59:54'),
(22, 10, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:02:05'),
(23, 10, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:03:04'),
(24, 11, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:03:06'),
(25, 13, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:05:04'),
(26, 13, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:06:04'),
(27, 14, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:06:05'),
(28, 14, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:07:04'),
(29, 14, 'ready', 'Automatically ready to ship', 1, 0, '2026-01-06 07:07:06'),
(30, 14, 'packed', 'Manually updated from ready to packed', 1, 1, '2026-01-06 07:11:19'),
(31, 13, 'shipped', 'Manually updated from ready to shipped', 1, 1, '2026-01-06 07:11:32'),
(32, 12, 'confirmed', 'Manually updated from ready to ship to confirmed', 1, 1, '2026-01-06 07:11:45'),
(33, 11, 'ready_to_ship', 'Manually updated from ready to ready_to_ship', 1, 1, '2026-01-06 07:12:03'),
(34, 10, 'delivered', 'Manually updated from ready to delivered', 1, 1, '2026-01-06 07:12:18'),
(35, 14, 'ready_to_ship', 'Manually updated from packed to ready_to_ship', 1, 1, '2026-01-06 07:14:39'),
(36, 13, 'out_for_delivery', 'Manually updated from shipped to out_for_delivery', 1, 1, '2026-01-06 07:14:51'),
(37, 14, 'shipped', 'Manually updated from ready_to_ship to shipped', 1, 1, '2026-01-06 08:48:14'),
(38, 12, 'packed', 'Manually updated from confirmed to packed', 1, 1, '2026-01-06 08:48:28'),
(39, 15, 'packed', 'Manually updated from pending to packed', 1, 1, '2026-01-06 10:07:05'),
(40, 16, 'cancelled', 'Manually updated from pending to cancelled', 1, 1, '2026-02-12 09:56:36');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_payments`
--

CREATE TABLE `pooja_payments` (
  `id` int(11) NOT NULL,
  `order_id` varchar(255) NOT NULL,
  `payment_id` varchar(255) DEFAULT NULL,
  `razorpay_order_id` varchar(255) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(10) DEFAULT 'INR',
  `receipt` varchar(255) DEFAULT NULL,
  `payment_method` varchar(50) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'pending',
  `signature` varchar(255) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_payments`
--

INSERT INTO `pooja_payments` (`id`, `order_id`, `payment_id`, `razorpay_order_id`, `amount`, `currency`, `receipt`, `payment_method`, `status`, `signature`, `user_id`, `email`, `phone`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'order_RqHCjLiiOvEFdy', 'pay_RqHCqZOKYAaszV', NULL, 105.00, 'INR', 'receipt_1765450011422', 'netbanking', 'paid', '4d8ccee5f53ed71ba0aa1d876f77965840bc7d2a94fce87b6420a866cedf9e2e', NULL, NULL, NULL, NULL, '2025-12-11 10:46:52', '2025-12-11 10:47:18'),
(2, 'order_RsyfukgLf72xsS', NULL, NULL, 903.17, 'INR', 'receipt_1766039778305', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-12-18 06:36:21', '2025-12-18 06:36:21'),
(3, 'order_RtNeWhbtFUyYDz', NULL, NULL, 812.85, 'INR', 'receipt_1766127739926', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-12-19 07:02:21', '2025-12-19 07:02:21'),
(4, 'order_RtljltSQBjpnEu', 'pay_Rtlk7mt0xnDJNh', NULL, 963.17, 'INR', 'receipt_1766212555440', 'netbanking', 'paid', '982017d7eac36af2c4f490ec8a5153b9451fce3cb7b2508063a4ff322b43938c', NULL, NULL, NULL, NULL, '2025-12-20 06:36:01', '2025-12-20 06:36:39'),
(5, 'order_RvKZbzTE0U5zze', NULL, NULL, 903.17, 'INR', 'receipt_1766553575907', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-12-24 05:19:39', '2025-12-24 05:19:39'),
(6, 'order_RvKcJ9dKpvCTWG', NULL, NULL, 903.17, 'INR', 'receipt_1766553730111', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-12-24 05:22:12', '2025-12-24 05:22:12'),
(7, 'order_RvMj69fvHIMqeZ', 'pay_RvMjIGm2Q5o60K', NULL, 538.24, 'INR', 'receipt_1766561158070', 'netbanking', 'paid', '30e09a05130e6922e113e756f857e2ff488f4381de311c65c039009939cb6eeb', NULL, NULL, NULL, NULL, '2025-12-24 07:26:01', '2025-12-24 07:26:28'),
(8, 'order_RwW1Bgwf3Z0kh1', 'pay_RwW1JNYxvaSL3e', NULL, 411.78, 'INR', 'receipt_1766812220106', 'netbanking', 'paid', '27dbad6e39b30228bef2e8ac3210f3797eca9e423c8b912e7c548c26a0af8850', NULL, NULL, NULL, NULL, '2025-12-27 05:10:22', '2025-12-27 05:10:46'),
(9, 'order_RxQlVcTgW7iqKS', 'pay_RxQm2hv1ACjQME', NULL, 199.60, 'INR', 'receipt_1767012061193', 'netbanking', 'paid', 'cc2be128ae1a13e1ccc00cbe30d68eea3f01eb24ad4e0d19b854bbce82274efa', NULL, NULL, NULL, NULL, '2025-12-29 12:41:04', '2025-12-29 12:41:53'),
(10, 'order_Ry7rQfYNer3bfj', 'pay_Ry7rX9K8UufC3E', NULL, 119.79, 'INR', 'receipt_1767163828030', 'netbanking', 'paid', 'eb91a6f39fa8ab2dd3262459e5aedf787729ed9188a65436bd8d1378b0d41a02', NULL, NULL, NULL, NULL, '2025-12-31 06:50:29', '2025-12-31 06:50:52'),
(11, 'order_Ry7ticy6rcvqWL', 'pay_Ry7tnymOFBvID1', NULL, 411.78, 'INR', 'receipt_1767163959150', 'netbanking', 'paid', '3ec4198888796e8f0eb5626cc50f07e7c51d8e1566076a56a1c502d36ddd8c4e', NULL, NULL, NULL, NULL, '2025-12-31 06:52:39', '2025-12-31 06:53:00'),
(12, 'order_RzNfQ9NdJAUmik', 'pay_RzNfXzkkdOhXhO', NULL, 119.79, 'INR', 'receipt_1767437831566', 'netbanking', 'paid', '01ffd1573fb532c95d22de79844ceb4918c13e59d7dd297d6d3a8bb853916ffc', NULL, NULL, NULL, NULL, '2026-01-03 10:57:13', '2026-01-03 10:57:39'),
(13, 'order_S09wUS1342SEvK', 'pay_S09wcX5kEPARAY', NULL, 134.50, 'INR', 'receipt_1767607837114', 'netbanking', 'paid', '8128daf137cc05b789921a54f05bac4e3411111d29e7ac46ed01ebcce0bf69a5', NULL, NULL, NULL, NULL, '2026-01-05 10:10:40', '2026-01-05 10:11:07'),
(14, 'order_S0AQ4e3b26Vg6f', 'pay_S0AQBAXFzqPCsV', NULL, 199.60, 'INR', 'receipt_1767609519151', 'netbanking', 'paid', 'ac9e5f1af21f9c303961750ca142edff6c0f53f502b40f2bc01a505801f4cedc', NULL, NULL, NULL, NULL, '2026-01-05 10:38:40', '2026-01-05 10:39:04'),
(15, 'order_S0UF1F9nwNqCEn', 'pay_S0UFLrZZKz3lj5', NULL, 411.78, 'INR', 'receipt_1767679322099', 'netbanking', 'paid', '1979057585f7cfd465e006448d027ee026a447ecd56e24b8fd50c66fc14588a3', NULL, NULL, NULL, NULL, '2026-01-06 06:02:05', '2026-01-06 06:02:43'),
(16, 'order_S0UTwuuBBYbDkN', 'pay_S0UU3sWWCXSKWr', NULL, 411.78, 'INR', 'receipt_1767680171406', 'netbanking', 'paid', '50e8d577a7fe872e66418c22d42aab818fd79fe2c3e8e2f72228d2fb99dece75', NULL, NULL, NULL, NULL, '2026-01-06 06:16:13', '2026-01-06 06:16:36'),
(17, 'order_S0Ubn8yCL1JLHX', NULL, NULL, 199.60, 'INR', 'receipt_1767680616849', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2026-01-06 06:23:38', '2026-01-06 06:23:38'),
(18, 'order_S0UnsoePSPR0ru', NULL, NULL, 518.24, 'INR', 'receipt_1767681303626', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2026-01-06 06:35:05', '2026-01-06 06:35:05'),
(19, 'order_S0UsPdQCu8qzn5', 'pay_S0UsV14SPyKu3y', NULL, 571.38, 'INR', 'receipt_1767681560899', 'netbanking', 'paid', '3754ce7239d5a902ffeedcb74d4a4998fb2b306e2a4d479d4f7641273afcf3b4', NULL, NULL, NULL, NULL, '2026-01-06 06:39:22', '2026-01-06 06:39:43'),
(20, 'order_S0V7mgpah7VQUN', 'pay_S0V7rGnt1LKbs8', NULL, 119.79, 'INR', 'receipt_1767682433253', 'netbanking', 'paid', '62cf774dcdbc630da7eef34182150f3ec95a5b64c468ffb3659948d036a15700', NULL, NULL, NULL, NULL, '2026-01-06 06:53:55', '2026-01-06 06:54:15'),
(21, 'order_S0YNv2fUg8QkvN', 'pay_S0YO5gq7eWQhBX', NULL, 134.50, 'INR', 'receipt_1767693913942', 'netbanking', 'paid', '9d2a7f9274f62e157858c66b1bad31dbb067d2b1a6453e37bdcd4104434cbffe', NULL, NULL, NULL, NULL, '2026-01-06 10:05:17', '2026-01-06 10:05:44'),
(22, 'order_SEQUHEnu2NZ8Oe', 'pay_SEQUgsm4Yvn0Fo', NULL, 134.50, 'INR', 'receipt_1770722865776', 'netbanking', 'paid', '0a2168d405ce3d063a74d2379ec096f93d0b5545a44b290b600b23a7f25b3fce', NULL, NULL, NULL, NULL, '2026-02-10 11:27:46', '2026-02-10 11:28:30');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_pincode`
--

CREATE TABLE `pooja_pincode` (
  `id` int(11) NOT NULL,
  `pincode` varchar(10) NOT NULL,
  `delivery_available` tinyint(1) DEFAULT '1',
  `estimated_days` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `zone_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_pincode`
--

INSERT INTO `pooja_pincode` (`id`, `pincode`, `delivery_available`, `estimated_days`, `created_at`, `zone_id`) VALUES
(1, '530001', 1, 2, '2025-12-16 05:42:24', NULL),
(2, '530002', 1, 2, '2025-12-16 05:42:47', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `pooja_products`
--

CREATE TABLE `pooja_products` (
  `product_id` int(11) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `base_price` decimal(10,2) DEFAULT NULL,
  `discount` decimal(5,2) DEFAULT '0.00',
  `description` text,
  `product_images` text,
  `category_id` int(11) NOT NULL,
  `brand_id` int(11) NOT NULL,
  `unit_id` int(11) DEFAULT NULL,
  `unit_prices` text,
  `sku` varchar(100) DEFAULT NULL,
  `size` varchar(50) DEFAULT NULL,
  `color` varchar(50) DEFAULT NULL,
  `weight` decimal(10,2) DEFAULT NULL,
  `meta_tags` varchar(255) DEFAULT NULL,
  `product_status` enum('active','inactive','featured') DEFAULT 'active',
  `meta_title` varchar(255) DEFAULT NULL,
  `meta_description` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `tax_id` int(11) DEFAULT NULL,
  `variations` text,
  `has_variants` tinyint(1) DEFAULT '0',
  `discount_type` enum('percentage','fixed','none') DEFAULT 'percentage',
  `discount_start_date` datetime DEFAULT NULL,
  `discount_end_date` datetime DEFAULT NULL,
  `original_price` decimal(10,2) DEFAULT NULL,
  `availability` enum('available','not_available') DEFAULT 'available'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_products`
--

INSERT INTO `pooja_products` (`product_id`, `product_name`, `slug`, `price`, `base_price`, `discount`, `description`, `product_images`, `category_id`, `brand_id`, `unit_id`, `unit_prices`, `sku`, `size`, `color`, `weight`, `meta_tags`, `product_status`, `meta_title`, `meta_description`, `created_at`, `updated_at`, `is_featured`, `tax_id`, `variations`, `has_variants`, `discount_type`, `discount_start_date`, `discount_end_date`, `original_price`, `availability`) VALUES
(1, 'Apples', 'Apples', 150.00, 300.00, 5.00, 'Buy fresh and organically grown apples online.', '[\"1765369207561-924644389-apple.avif\",\"1765864588456-13112004-apple1.jpg\",\"1765864588456-233204034-apple2.jpg\"]', 1, 1, 3, '{\"1\":300,\"3\":150}', 'SHG-001', '1Kg', '', 0.00, 'Apples, Organic', 'active', 'Fresh Apples Online – Buy Organic & Juicy Apples', 'Shop fresh, crisp, and juicy apples online. Choose from a variety of organic and premium apples perfect for snacking, baking, and healthy eating. Fast delivery available.', '2025-12-10 12:20:12', '2025-12-29 12:38:09', 1, 2, '[]', 0, 'percentage', NULL, NULL, 299.99, 'not_available'),
(2, 'Tomatos', 'Tomatos', 100.00, 100.00, 10.00, 'Tomatoes are fresh, juicy, and naturally rich in vitamins and antioxidants.', '[\"1765432112660-660808403-tomato.jpg\"]', 1, 1, 2, '{\"1\":100,\"2\":150,\"4\":49.98}', 'SHG-002', '', '', 0.00, 'Tomatos, Organic', 'active', 'Fresh Tomatoes – Premium Quality, Farm-Fresh & Juicy | Buy Online', 'Buy fresh, juicy, and high-quality tomatoes online. Handpicked from trusted farms, rich in flavor, and perfect for cooking, salads, and daily meals. Get fast delivery and the best prices on farm-fresh tomatoes.', '2025-12-11 05:48:35', '2025-12-18 05:32:44', 0, 1, '[]', 0, 'percentage', NULL, NULL, 100.00, 'available'),
(3, 'Cakes', 'Cakes', 350.00, NULL, 9.98, 'Indulge in our wide variety of cakes, crafted with the finest ingredients and a touch of love.', '[\"1765880737866-495502494-cake.jpg\"]', 3, 3, 3, '{\"1\":800,\"3\":350}', 'SHG-003', '', '', 0.00, 'Cakes', 'active', 'Cakes Online – Chocolate, Fruit, Cheesecakes & Custom Cakes', 'Order delicious cakes online! Choose from chocolate cakes, fruit cakes, cheesecakes, and custom cakes for birthdays, anniversaries, and special occasions. Freshly baked & delivered to your doorstep', '2025-12-16 10:25:40', '2025-12-18 06:32:53', 1, 3, NULL, 0, 'percentage', NULL, NULL, 350.00, 'available'),
(4, 'Dal ', 'Dal ', 79.99, NULL, 5.00, 'Dal grains are a rich source of protein, fiber, and essential nutrients that form the backbone of everyday Indian cooking', '[\"1766989102248-111003845-ChatGPT_Image_Dec_29__2025__11_44_03_AM.png\"]', 2, 2, NULL, NULL, 'SHG-004', '', '', 0.00, 'Dal', 'active', 'Dal Grains Online | Buy Fresh Toor, Moong, Chana & Masoor Dal', 'Buy premium quality dal grains online including toor dal, moong dal, masoor dal, chana dal, and urad dal. Fresh, nutritious, and hygienically packed for healthy cooking.', '2025-12-29 06:18:22', '2025-12-29 06:18:22', 1, 1, NULL, 0, 'percentage', NULL, NULL, NULL, 'not_available');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_reviews`
--

CREATE TABLE `pooja_reviews` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `rating` int(11) DEFAULT NULL,
  `comment` text,
  `image` varchar(255) DEFAULT NULL,
  `review_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_reviews`
--

INSERT INTO `pooja_reviews` (`id`, `user_id`, `product_id`, `order_id`, `rating`, `comment`, `image`, `review_date`) VALUES
(1, 1, 2, 2, 3, 'good taste', '[\"1765620713714-144910687-red_panda_ai__12_.jpeg\"]', '2025-12-13 10:11:54');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_units`
--

CREATE TABLE `pooja_units` (
  `unit_id` int(11) NOT NULL,
  `unit_name` varchar(50) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_units`
--

INSERT INTO `pooja_units` (`unit_id`, `unit_name`, `status`, `created_at`, `updated_at`) VALUES
(1, 'kilograms', 'active', '2025-12-15 10:47:47', '2025-12-15 10:47:47'),
(2, '100 Grams', 'active', '2025-12-15 10:48:08', '2025-12-22 10:52:32'),
(3, 'Half Kilo', 'active', '2025-12-16 05:21:13', '2025-12-16 05:21:13'),
(4, '250 grams', 'active', '2025-12-17 06:50:43', '2025-12-17 06:50:43');

-- --------------------------------------------------------

--
-- Table structure for table `pooja_wishlist`
--

CREATE TABLE `pooja_wishlist` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `pooja_wishlist`
--

INSERT INTO `pooja_wishlist` (`id`, `user_id`, `product_id`, `added_at`) VALUES
(4, 1, 3, '2025-12-20 09:09:35'),
(6, 2, 2, '2025-12-24 07:20:27'),
(7, 5, 1, '2026-02-10 18:45:10');

-- --------------------------------------------------------

--
-- Table structure for table `product_delivery_rules`
--

CREATE TABLE `product_delivery_rules` (
  `product_id` int(11) NOT NULL,
  `is_bulky` tinyint(1) DEFAULT '0',
  `is_fragile` tinyint(1) DEFAULT '0',
  `extra_delivery_charge` decimal(10,2) DEFAULT '0.00'
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `product_taxes`
--

CREATE TABLE `product_taxes` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `tax_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

CREATE TABLE `product_variants` (
  `variant_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `weight` decimal(10,3) NOT NULL,
  `unit` enum('g','kg','ml','l','piece','pack','box') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock` int(11) DEFAULT '0',
  `sku` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`variant_id`, `product_id`, `weight`, `unit`, `price`, `stock`, `sku`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 1, 2.000, 'kg', 200.00, 20, NULL, 1, '2025-12-15 06:03:48', '2025-12-15 06:03:48');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `session_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires` int(11) UNSIGNED NOT NULL,
  `data` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `shipping_methods`
--

CREATE TABLE `shipping_methods` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `cost` decimal(10,2) NOT NULL DEFAULT '0.00',
  `estimated_time` varchar(100) NOT NULL,
  `description` text,
  `min_order_amount` decimal(10,2) DEFAULT '0.00',
  `max_order_amount` decimal(10,2) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `pricing_type` enum('flat','range') DEFAULT 'flat',
  `range_rules` text
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `shipping_methods`
--

INSERT INTO `shipping_methods` (`id`, `name`, `cost`, `estimated_time`, `description`, `min_order_amount`, `max_order_amount`, `is_active`, `created_at`, `updated_at`, `pricing_type`, `range_rules`) VALUES
(3, 'Free Delivery', 0.00, '3', 'Free Delivery', 1500.00, NULL, 1, '2025-12-20 06:34:53', '2025-12-20 06:34:53', 'flat', NULL),
(6, 'Standard Delivery', 20.00, '3', NULL, 500.00, 1000.00, 1, '2025-12-24 06:04:27', '2025-12-24 06:04:27', 'flat', NULL),
(7, 'Standard Delivery', 40.00, '2', NULL, 0.00, 499.00, 1, '2025-12-24 10:35:51', '2025-12-24 10:35:51', 'flat', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `shipping_price_ranges`
--

CREATE TABLE `shipping_price_ranges` (
  `id` int(11) NOT NULL,
  `shipping_method_id` int(11) NOT NULL,
  `min_amount` decimal(10,2) NOT NULL,
  `max_amount` decimal(10,2) DEFAULT NULL,
  `cost` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

-- --------------------------------------------------------

--
-- Table structure for table `taxes`
--

CREATE TABLE `taxes` (
  `id` int(11) NOT NULL,
  `tax_name` varchar(100) NOT NULL,
  `rate` decimal(5,2) NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `is_default` tinyint(1) DEFAULT '0',
  `apply_to_order` tinyint(1) DEFAULT '0',
  `priority` int(11) DEFAULT '0',
  `apply_to_all_products` tinyint(1) DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `taxes`
--

INSERT INTO `taxes` (`id`, `tax_name`, `rate`, `is_active`, `is_default`, `apply_to_order`, `priority`, `apply_to_all_products`, `created_at`, `updated_at`) VALUES
(1, 'GST', 5.00, 1, 0, 0, 0, 0, '2025-12-10 09:13:52', '2025-12-10 09:13:52'),
(2, 'GST', 12.00, 1, 0, 0, 0, 0, '2025-12-10 09:14:05', '2025-12-10 09:14:05'),
(3, 'GST', 18.00, 1, 0, 0, 0, 0, '2025-12-10 09:14:17', '2025-12-10 09:14:17');

-- --------------------------------------------------------

--
-- Table structure for table `users_register`
--

CREATE TABLE `users_register` (
  `id` int(11) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phonenumber` varchar(15) NOT NULL,
  `password` varchar(255) NOT NULL,
  `gender` enum('Male','Female','Other') DEFAULT 'Other',
  `address` varchar(255) DEFAULT NULL,
  `profile` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

--
-- Dumping data for table `users_register`
--

INSERT INTO `users_register` (`id`, `fullname`, `email`, `phonenumber`, `password`, `gender`, `address`, `profile`, `created_at`) VALUES
(1, 'Madhu', 'lavetimadhavilatha19@gmail.com', '8367663572', '$2b$10$bFladEkiQMtJQI8UVYUF.e/OG0ymvNFlRU8i6NZn8n0c867md6J.e', 'Female', 'Visakhapatnam', '/uploads/users/1765258405489-168053294-_KYP7010.JPG', '2025-12-09 05:31:21'),
(2, 'Laveti Madhavi Latha', 'lavetimadhavilatha01@gmail.com', '8121562750', '$2b$10$3VjAxLOHVrEj8FJUltMqCu/o0y/HhveA29EMdd1cZCNXcehVxxWJa', 'Other', 'Visakhapatnam', '/uploads/users/1766987947492-888314787-_KYP7010.JPG', '2025-12-24 07:15:14'),
(3, 'prem', 'premsai618@gmail.com', '7036469660', '$2b$10$6JrInPYXREWcZdsrjdgUFONZspTPLAbERy1eaee9lJqOpFsEM62Ty', 'Other', 'Friends Complex, Ranastalam, Andhra Pradesh, India', '/uploads/users/1768037024099-98553314-VIZIANAGARAM_21.png', '2026-01-10 09:22:42'),
(4, 'MUKKERLA VENKATA SRINIVASA CHAKRAVARTY', 'mvsc.online@gmail.com', '9912115157', '$2b$10$NOaQxvKofPA2dxuYOJkbxO0DaJTZZHNpmTMbay0Nt7.RyFW8C/GiS', 'Other', NULL, NULL, '2026-01-10 10:07:16'),
(5, 'BUDDU SARATH', 'sarath@gmail.com', '9078171269', '$2b$10$dcQZX9C/xYBOiz4CqRGQa...Gui60WeGkbfAFzWGCgXZNZaDR57WK', 'Male', 'gajapati', NULL, '2026-02-10 10:02:17');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `admin_notifications`
--
ALTER TABLE `admin_notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `contact`
--
ALTER TABLE `contact`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `deal_products`
--
ALTER TABLE `deal_products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `delivery_weight_slabs`
--
ALTER TABLE `delivery_weight_slabs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `delivery_zones`
--
ALTER TABLE `delivery_zones`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `hero_carousel`
--
ALTER TABLE `hero_carousel`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `order_tax_breakdown`
--
ALTER TABLE `order_tax_breakdown`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `otps`
--
ALTER TABLE `otps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `poojaorder_items`
--
ALTER TABLE `poojaorder_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `poojaorder_returns`
--
ALTER TABLE `poojaorder_returns`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pooja_addresses`
--
ALTER TABLE `pooja_addresses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `pooja_brands`
--
ALTER TABLE `pooja_brands`
  ADD PRIMARY KEY (`brand_id`);

--
-- Indexes for table `pooja_cart`
--
ALTER TABLE `pooja_cart`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_cart` (`user_id`,`product_id`,`product_type`);

--
-- Indexes for table `pooja_categories`
--
ALTER TABLE `pooja_categories`
  ADD PRIMARY KEY (`category_id`),
  ADD UNIQUE KEY `category_name` (`category_name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `pooja_discounts`
--
ALTER TABLE `pooja_discounts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `pooja_orders`
--
ALTER TABLE `pooja_orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `delivery_address_id` (`delivery_address_id`),
  ADD KEY `fk_shipping_method` (`shipping_method_id`);

--
-- Indexes for table `pooja_order_shipping`
--
ALTER TABLE `pooja_order_shipping`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `pooja_order_status_history`
--
ALTER TABLE `pooja_order_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `pooja_payments`
--
ALTER TABLE `pooja_payments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `payment_id` (`payment_id`);

--
-- Indexes for table `pooja_pincode`
--
ALTER TABLE `pooja_pincode`
  ADD PRIMARY KEY (`id`),
  ADD KEY `zone_id` (`zone_id`);

--
-- Indexes for table `pooja_products`
--
ALTER TABLE `pooja_products`
  ADD PRIMARY KEY (`product_id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD KEY `fk_category` (`category_id`),
  ADD KEY `fk_brand` (`brand_id`),
  ADD KEY `fk_product_unit` (`unit_id`);

--
-- Indexes for table `pooja_reviews`
--
ALTER TABLE `pooja_reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `pooja_units`
--
ALTER TABLE `pooja_units`
  ADD PRIMARY KEY (`unit_id`),
  ADD UNIQUE KEY `unit_name` (`unit_name`);

--
-- Indexes for table `pooja_wishlist`
--
ALTER TABLE `pooja_wishlist`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_product` (`user_id`,`product_id`),
  ADD KEY `fk_wishlist_product` (`product_id`);

--
-- Indexes for table `product_delivery_rules`
--
ALTER TABLE `product_delivery_rules`
  ADD PRIMARY KEY (`product_id`);

--
-- Indexes for table `product_taxes`
--
ALTER TABLE `product_taxes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `tax_id` (`tax_id`);

--
-- Indexes for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`variant_id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD KEY `idx_product_id` (`product_id`),
  ADD KEY `idx_sku` (`sku`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`session_id`);

--
-- Indexes for table `shipping_methods`
--
ALTER TABLE `shipping_methods`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `shipping_price_ranges`
--
ALTER TABLE `shipping_price_ranges`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_shipping_method` (`shipping_method_id`);

--
-- Indexes for table `taxes`
--
ALTER TABLE `taxes`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users_register`
--
ALTER TABLE `users_register`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `admin_notifications`
--
ALTER TABLE `admin_notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `contact`
--
ALTER TABLE `contact`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `deal_products`
--
ALTER TABLE `deal_products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `delivery_weight_slabs`
--
ALTER TABLE `delivery_weight_slabs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `delivery_zones`
--
ALTER TABLE `delivery_zones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hero_carousel`
--
ALTER TABLE `hero_carousel`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `order_tax_breakdown`
--
ALTER TABLE `order_tax_breakdown`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `otps`
--
ALTER TABLE `otps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `poojaorder_items`
--
ALTER TABLE `poojaorder_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `poojaorder_returns`
--
ALTER TABLE `poojaorder_returns`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `pooja_addresses`
--
ALTER TABLE `pooja_addresses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `pooja_brands`
--
ALTER TABLE `pooja_brands`
  MODIFY `brand_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `pooja_cart`
--
ALTER TABLE `pooja_cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT for table `pooja_categories`
--
ALTER TABLE `pooja_categories`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `pooja_discounts`
--
ALTER TABLE `pooja_discounts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `pooja_orders`
--
ALTER TABLE `pooja_orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `pooja_order_shipping`
--
ALTER TABLE `pooja_order_shipping`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `pooja_order_status_history`
--
ALTER TABLE `pooja_order_status_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `pooja_payments`
--
ALTER TABLE `pooja_payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `pooja_pincode`
--
ALTER TABLE `pooja_pincode`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `pooja_products`
--
ALTER TABLE `pooja_products`
  MODIFY `product_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `pooja_reviews`
--
ALTER TABLE `pooja_reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `pooja_units`
--
ALTER TABLE `pooja_units`
  MODIFY `unit_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `pooja_wishlist`
--
ALTER TABLE `pooja_wishlist`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `product_taxes`
--
ALTER TABLE `product_taxes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `variant_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `shipping_methods`
--
ALTER TABLE `shipping_methods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `shipping_price_ranges`
--
ALTER TABLE `shipping_price_ranges`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `taxes`
--
ALTER TABLE `taxes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `users_register`
--
ALTER TABLE `users_register`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `order_tax_breakdown`
--
ALTER TABLE `order_tax_breakdown`
  ADD CONSTRAINT `order_tax_breakdown_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `pooja_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `poojaorder_items`
--
ALTER TABLE `poojaorder_items`
  ADD CONSTRAINT `poojaorder_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `pooja_orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `poojaorder_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_addresses`
--
ALTER TABLE `pooja_addresses`
  ADD CONSTRAINT `pooja_addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users_register` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_cart`
--
ALTER TABLE `pooja_cart`
  ADD CONSTRAINT `pooja_cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users_register` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_orders`
--
ALTER TABLE `pooja_orders`
  ADD CONSTRAINT `fk_shipping_method` FOREIGN KEY (`shipping_method_id`) REFERENCES `shipping_methods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `pooja_orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users_register` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `pooja_orders_ibfk_2` FOREIGN KEY (`delivery_address_id`) REFERENCES `pooja_addresses` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `pooja_order_shipping`
--
ALTER TABLE `pooja_order_shipping`
  ADD CONSTRAINT `pooja_order_shipping_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `pooja_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_order_status_history`
--
ALTER TABLE `pooja_order_status_history`
  ADD CONSTRAINT `pooja_order_status_history_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `pooja_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_pincode`
--
ALTER TABLE `pooja_pincode`
  ADD CONSTRAINT `pooja_pincode_ibfk_1` FOREIGN KEY (`zone_id`) REFERENCES `delivery_zones` (`id`);

--
-- Constraints for table `pooja_products`
--
ALTER TABLE `pooja_products`
  ADD CONSTRAINT `fk_brand` FOREIGN KEY (`brand_id`) REFERENCES `pooja_brands` (`brand_id`),
  ADD CONSTRAINT `fk_category` FOREIGN KEY (`category_id`) REFERENCES `pooja_categories` (`category_id`),
  ADD CONSTRAINT `fk_product_unit` FOREIGN KEY (`unit_id`) REFERENCES `pooja_units` (`unit_id`);

--
-- Constraints for table `pooja_reviews`
--
ALTER TABLE `pooja_reviews`
  ADD CONSTRAINT `pooja_reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users_register` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `pooja_reviews_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `pooja_reviews_ibfk_3` FOREIGN KEY (`order_id`) REFERENCES `pooja_orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pooja_wishlist`
--
ALTER TABLE `pooja_wishlist`
  ADD CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users_register` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `product_delivery_rules`
--
ALTER TABLE `product_delivery_rules`
  ADD CONSTRAINT `product_delivery_rules_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`);

--
-- Constraints for table `product_taxes`
--
ALTER TABLE `product_taxes`
  ADD CONSTRAINT `product_taxes_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `product_taxes_ibfk_2` FOREIGN KEY (`tax_id`) REFERENCES `taxes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `pooja_products` (`product_id`) ON DELETE CASCADE;

--
-- Constraints for table `shipping_price_ranges`
--
ALTER TABLE `shipping_price_ranges`
  ADD CONSTRAINT `shipping_price_ranges_ibfk_1` FOREIGN KEY (`shipping_method_id`) REFERENCES `shipping_methods` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
