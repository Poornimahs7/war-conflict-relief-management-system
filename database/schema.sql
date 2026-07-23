-- =====================================================
-- WAR & CONFLICT RELIEF MANAGEMENT SYSTEM
-- Complete MySQL Database Schema
-- Normalized to BCNF (Boyce-Codd Normal Form)
-- =====================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS war_conflict_relief
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE war_conflict_relief;

-- =====================================================
-- TABLE: Users
-- Stores system users with roles (Admin, Volunteer, NGO Staff)
-- =====================================================
CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Volunteer', 'NGO Staff') NOT NULL DEFAULT 'Volunteer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Conflicts
-- Stores war/conflict information
-- =====================================================
CREATE TABLE IF NOT EXISTS Conflicts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  region VARCHAR(100) NOT NULL,
  country VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  severity ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
  status ENUM('Active', 'Resolved', 'Escalating', 'Contained') NOT NULL DEFAULT 'Active',
  affected_population INT NOT NULL DEFAULT 0 CHECK (affected_population >= 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_severity (severity),
  INDEX idx_country (country),
  INDEX idx_region (region),
  CHECK (end_date IS NULL OR end_date >= start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Relief_Camps
-- Stores refugee camp information
-- =====================================================
CREATE TABLE IF NOT EXISTS Relief_Camps (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  location VARCHAR(200) NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0),
  current_occupancy INT NOT NULL DEFAULT 0 CHECK (current_occupancy >= 0),
  medical_support BOOLEAN NOT NULL DEFAULT FALSE,
  food_supply_status ENUM('Adequate', 'Low', 'Critical', 'None') NOT NULL DEFAULT 'Adequate',
  conflict_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (conflict_id) REFERENCES Conflicts(id) ON DELETE CASCADE,
  INDEX idx_conflict (conflict_id),
  INDEX idx_food_status (food_supply_status),
  CHECK (current_occupancy <= capacity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Refugees
-- Stores refugee information
-- =====================================================
CREATE TABLE IF NOT EXISTS Refugees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  age INT NOT NULL CHECK (age >= 0 AND age <= 150),
  gender ENUM('Male', 'Female', 'Other', 'Prefer not to say') NOT NULL,
  origin_region VARCHAR(100) NOT NULL,
  health_status ENUM('Good', 'Fair', 'Poor', 'Critical') NOT NULL DEFAULT 'Good',
  camp_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (camp_id) REFERENCES Relief_Camps(id) ON DELETE CASCADE,
  INDEX idx_camp (camp_id),
  INDEX idx_health (health_status),
  INDEX idx_gender (gender)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Aid_Distributions
-- Stores aid distribution records
-- =====================================================
CREATE TABLE IF NOT EXISTS Aid_Distributions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  aid_type VARCHAR(100) NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL CHECK (quantity > 0),
  distribution_date DATE NOT NULL,
  distributed_by VARCHAR(100) NOT NULL,
  camp_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (camp_id) REFERENCES Relief_Camps(id) ON DELETE CASCADE,
  INDEX idx_camp (camp_id),
  INDEX idx_date (distribution_date),
  INDEX idx_aid_type (aid_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Volunteers
-- Stores volunteer information
-- =====================================================
CREATE TABLE IF NOT EXISTS Volunteers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  skills VARCHAR(255) NOT NULL,
  availability_status ENUM('Available', 'Busy', 'On Leave', 'Unavailable') NOT NULL DEFAULT 'Available',
  assigned_camp INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_camp) REFERENCES Relief_Camps(id) ON DELETE SET NULL,
  INDEX idx_availability (availability_status),
  INDEX idx_assigned_camp (assigned_camp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: NGOs
-- Stores NGO information
-- =====================================================
CREATE TABLE IF NOT EXISTS NGOs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ngo_name VARCHAR(200) NOT NULL,
  contact_email VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  focus_area VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (contact_email),
  INDEX idx_focus (focus_area)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Emergency_Requests
-- Stores emergency request records
-- =====================================================
CREATE TABLE IF NOT EXISTS Emergency_Requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_type VARCHAR(100) NOT NULL,
  urgency_level ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL CHECK (CHAR_LENGTH(description) >= 10),
  request_date DATE NOT NULL,
  status ENUM('Pending', 'In Progress', 'Resolved', 'Cancelled') NOT NULL DEFAULT 'Pending',
  camp_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (camp_id) REFERENCES Relief_Camps(id) ON DELETE CASCADE,
  INDEX idx_camp (camp_id),
  INDEX idx_urgency (urgency_level),
  INDEX idx_status (status),
  INDEX idx_request_date (request_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- TABLE: Activity_Logs (for trigger logging)
-- =====================================================
CREATE TABLE IF NOT EXISTS Activity_Logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_name VARCHAR(50) NOT NULL,
  action VARCHAR(20) NOT NULL,
  record_id INT NOT NULL,
  details TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_table (table_name),
  INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
