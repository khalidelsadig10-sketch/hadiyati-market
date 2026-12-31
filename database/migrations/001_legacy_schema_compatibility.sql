-- Hadiyati Market legacy schema compatibility migration
-- Run this ONCE against an existing legacy TiDB/MySQL database after taking a verified backup.
-- For a brand-new empty database, do not run this file; the application creates its schema.

ALTER TABLE users
  MODIFY COLUMN role ENUM('customer', 'staff', 'admin', 'super_admin') NOT NULL DEFAULT 'customer',
  ADD COLUMN store_id INT NULL,
  ADD COLUMN permissions_json TEXT NULL;

ALTER TABLE products
  MODIFY COLUMN slug VARCHAR(180) NULL,
  ADD COLUMN store_id INT NULL;

ALTER TABLE orders
  ADD COLUMN store_id INT NULL;

ALTER TABLE delivery_zones
  ADD COLUMN store_id INT NULL,
  DROP INDEX name,
  ADD UNIQUE KEY uq_delivery_zone_store_name (store_id, name);

ALTER TABLE gift_wrap_options
  ADD COLUMN store_id INT NULL,
  DROP INDEX name,
  ADD UNIQUE KEY uq_gift_wrap_store_name (store_id, name);

-- The stores table and any other missing application tables are created by
-- SQLAlchemy during the first controlled startup (AUTO_INIT_DB=true).
