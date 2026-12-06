-- ==================================================
-- CAREER CANVAS - MySQL Database Setup Script
-- Web Application Development Lab (CA2)
-- ==================================================

-- Create database if it does not already exist
CREATE DATABASE IF NOT EXISTS career_canvas_db;
USE career_canvas_db;

-- 1. Users table for simple student login
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default demo user for college submission testing
INSERT IGNORE INTO users (username, password, full_name)
VALUES ('student', '12345', 'Student User');

-- 2. Resumes table storing all 7 sections of Career Canvas
CREATE TABLE IF NOT EXISTS resumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    prof_title VARCHAR(150) DEFAULT '',
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(50) DEFAULT '',
    address VARCHAR(255) DEFAULT '',
    city VARCHAR(150) DEFAULT '',
    linkedin VARCHAR(255) DEFAULT '',
    github VARCHAR(255) DEFAULT '',
    summary TEXT,

    edu1_degree VARCHAR(150) DEFAULT '',
    edu1_college VARCHAR(200) DEFAULT '',
    edu1_univ VARCHAR(200) DEFAULT '',
    edu1_year VARCHAR(50) DEFAULT '',
    edu1_grade VARCHAR(50) DEFAULT '',

    edu2_degree VARCHAR(150) DEFAULT '',
    edu2_college VARCHAR(200) DEFAULT '',
    edu2_univ VARCHAR(200) DEFAULT '',
    edu2_year VARCHAR(50) DEFAULT '',
    edu2_grade VARCHAR(50) DEFAULT '',

    skills TEXT,

    proj1_name VARCHAR(200) DEFAULT '',
    proj1_tech VARCHAR(200) DEFAULT '',
    proj1_desc TEXT,

    proj2_name VARCHAR(200) DEFAULT '',
    proj2_tech VARCHAR(200) DEFAULT '',
    proj2_desc TEXT,

    exp1_role VARCHAR(150) DEFAULT '',
    exp1_company VARCHAR(150) DEFAULT '',
    exp1_duration VARCHAR(100) DEFAULT '',
    exp1_desc TEXT,

    certifications TEXT,
    hobbies TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
