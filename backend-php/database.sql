-- PGHub MySQL Database Schema & Sample Seed Data
-- Engine: InnoDB, Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS pghub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pghub_db;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20) DEFAULT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'owner', 'admin') NOT NULL DEFAULT 'student',
  preferred_city VARCHAR(60) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pg_listings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(60) NOT NULL,
  locality VARCHAR(120) NOT NULL,
  address VARCHAR(240) NOT NULL,
  pg_type ENUM('Boys PG', 'Girls PG', 'Co-living') NOT NULL,
  monthly_rent INT UNSIGNED NOT NULL,
  security_deposit INT UNSIGNED NOT NULL DEFAULT 0,
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
  description TEXT NOT NULL,
  rules TEXT DEFAULT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  verified TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pg_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_city_type_rent (city, pg_type, monthly_rent)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pg_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pg_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary TINYINT(1) NOT NULL DEFAULT 0,
  sort_order TINYINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_img_pg FOREIGN KEY (pg_id) REFERENCES pg_listings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS amenities (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pg_amenities (
  pg_id INT UNSIGNED NOT NULL,
  amenity_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (pg_id, amenity_id),
  CONSTRAINT fk_pga_pg FOREIGN KEY (pg_id) REFERENCES pg_listings(id) ON DELETE CASCADE,
  CONSTRAINT fk_pga_amenity FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS favorites (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  pg_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_pg (user_id, pg_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_pg FOREIGN KEY (pg_id) REFERENCES pg_listings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  pg_id INT UNSIGNED NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(160) NOT NULL,
  move_in_date DATE NOT NULL,
  occupancy_type ENUM('Single Sharing', 'Double Sharing', 'Triple Sharing') NOT NULL DEFAULT 'Double Sharing',
  message TEXT NOT NULL,
  status ENUM('pending', 'contacted', 'closed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_inq_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_inq_pg FOREIGN KEY (pg_id) REFERENCES pg_listings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed Core Amenities
INSERT IGNORE INTO amenities (name) VALUES
  ('AC'), ('WiFi'), ('Meals'), ('Laundry'), ('Power Backup'),
  ('CCTV'), ('Housekeeping'), ('RO Water'), ('Parking'), ('Gym');

-- Seed Sample Owner (bcrypt hash for 'ChangeMe@123' — rotate before production)
INSERT IGNORE INTO users (id, full_name, email, phone, password_hash, role, preferred_city) VALUES
  (1, 'Rajesh Sharma', 'owner@pghub.in', '+91 98100 11223', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'owner', 'Noida');

-- Seed Featured PG Listings
INSERT IGNORE INTO pg_listings (id, owner_id, name, city, locality, address, pg_type, monthly_rent, security_deposit, rating, description, featured, verified) VALUES
  (1, 1, 'Dream PG', 'Noida', 'Sector 62, Noida', 'Plot B-24, Institutional Area, Sector 62, Noida 201309', 'Boys PG', 7500, 7500, 4.7, 'Modern student and IT professional PG near Sector 62 Metro with AC, WiFi, and home-cooked meals.', 1, 1),
  (2, 1, 'Comfort Stay', 'Delhi', 'Rohini, Delhi', 'House 18, Pocket D-12, Sector 7, Rohini, New Delhi 110085', 'Girls PG', 8000, 8000, 4.6, 'Safe female-warden-managed Girls PG near Rohini West Metro with sunlit rooms and hygienic meals.', 1, 1),
  (3, 1, 'Happy Home PG', 'Bangalore', 'Koramangala, Bangalore', '42, 4th Block, 80 Feet Road, Koramangala, Bengaluru 560034', 'Co-living', 9000, 12000, 4.8, 'Boutique co-living PG in Koramangala 4th Block featuring balconies, ergonomic workspaces, and fiber WiFi.', 1, 1);

INSERT IGNORE INTO pg_amenities (pg_id, amenity_id)
SELECT p.id, a.id FROM pg_listings p JOIN amenities a ON a.name IN ('AC', 'WiFi', 'Meals');
