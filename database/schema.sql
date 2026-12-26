-- ============================================
-- Hola Gifts – Online Store | MySQL 8.x Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS hola_gifts
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hola_gifts;

-- 1. Users (Customer / Staff / Admin)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'staff', 'admin') NOT NULL DEFAULT 'customer',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Addresses
CREATE TABLE IF NOT EXISTS addresses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(80) NOT NULL DEFAULT 'المنزل',
  city VARCHAR(80) NOT NULL,
  street_details VARCHAR(255) NOT NULL,
  notes VARCHAR(255) NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Categories
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name_ar VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  icon VARCHAR(32) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Products
CREATE TABLE IF NOT EXISTS products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NULL,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  description TEXT NULL,
  price DECIMAL(10, 2) NOT NULL,
  old_price DECIMAL(10, 2) NULL,
  stock_qty INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500) NULL,
  gallery_json TEXT NULL,
  image_emoji VARCHAR(16) NULL DEFAULT '🎁',
  badge VARCHAR(60) NULL,
  accent VARCHAR(24) NULL DEFAULT 'pink',
  allow_gift_wrap BOOLEAN NOT NULL DEFAULT TRUE,
  allow_card_message BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- 5. Product Images
CREATE TABLE IF NOT EXISTS product_images (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 6. Orders
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  fulfillment_type ENUM('delivery', 'pickup') NOT NULL DEFAULT 'delivery',
  address_id BIGINT UNSIGNED NULL,
  delivery_address VARCHAR(255) NULL,
  payment_method VARCHAR(30) NULL DEFAULT 'cod',
  delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  wrap_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  gift_message VARCHAR(300) NULL,
  status ENUM(
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'ready_for_pickup',
    'delivered',
    'picked_up',
    'cancelled'
  ) NOT NULL DEFAULT 'pending',
  notes VARCHAR(300) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_orders_address FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL
);

-- 7. Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NULL,
  product_name VARCHAR(160) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  gift_wrap VARCHAR(80) NULL,
  greeting_card VARCHAR(300) NULL,
  line_total DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- 8. Order Status History
CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  status VARCHAR(40) NOT NULL,
  changed_by BIGINT UNSIGNED NULL,
  note VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_status_history_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_status_history_user FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 9. Payments
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  method ENUM('cod', 'bank_transfer', 'card', 'wallet') NOT NULL DEFAULT 'cod',
  amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  reference_no VARCHAR(120) NULL,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 10. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NULL,
  author_name VARCHAR(120) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 11. Admin Activity Logs & Store Settings
CREATE TABLE IF NOT EXISTS admin_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(60) NULL,
  entity_id BIGINT UNSIGNED NULL,
  details TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS store_settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 12. Delivery Zones & Gift Wrap Options
CREATE TABLE IF NOT EXISTS delivery_zones (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS gift_wrap_options (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- ============================================
-- Seed Data
-- ============================================
INSERT IGNORE INTO categories (name_ar, name_en, slug, icon, sort_order) VALUES
  ('بوكسات الهدايا', 'Gift Boxes', 'gift-boxes', '🎁', 1),
  ('الورود والباقات', 'Flowers', 'flowers', '🌹', 2),
  ('العطور', 'Perfumes', 'perfumes', '✨', 3),
  ('الشوكولاتة', 'Chocolates', 'chocolates', '🍫', 4),
  ('إكسسوارات وهدايا خاصة', 'Accessories', 'accessories', '🎀', 5);

INSERT IGNORE INTO products (category_id, name, slug, description, price, old_price, stock_qty, is_featured) VALUES
  (1, 'بوكس السعادة الملكي', 'royal-happiness-box', 'بوكس هدايا فاخر يضم عطر ناعم، شوكولاتة بلجيكية، وبطاقة إهداء مكتوبة بخط جميل.', 14500, 17000, 12, TRUE),
  (2, 'باقة الورد الوردي الفاخرة', 'pink-rose-bouquet', 'تنسيق أنيق من الورد الجوري الوردي مع تغليف حريري وشريط ستان أزرق.', 9500, NULL, 18, TRUE),
  (3, 'طقم عطر هولا سيجنتشر', 'hola-signature-perfume', 'عطر زهري فاخر يدوم طويلاً داخل علبة إهداء أنيقة مناسبة لكل المناسبات.', 18500, 21000, 7, TRUE),
  (4, 'صندوق الشوكولاتة البلجيكية', 'belgian-chocolate-box', 'تشكيلة مميزة من 24 قطعة شوكولاتة فاخرة بنكهات البندق والكراميل.', 8200, NULL, 25, FALSE),
  (1, 'بوكس عيد الميلاد المميز', 'birthday-special-box', 'هدية متكاملة لأعياد الميلاد مع بالون هيليوم، مج حراري، وشوكولاتة.', 12000, 13800, 10, TRUE),
  (5, 'طقم ساعة وإسوارة هدايا', 'watch-bracelet-set', 'طقم إكسسوارات أنيق بتصميم عصري داخل علبة مخملية جاهزة للإهداء.', 16500, NULL, 4, FALSE);

INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES
  ('store_name', 'Hola For Gifts - هولا للهدايا'),
  ('currency', 'ج.س'),
  ('delivery_fee', '1500'),
  ('gift_wrap_fee', '1000'),
  ('whatsapp_number', '+249000000000');
