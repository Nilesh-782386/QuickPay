-- QuickPay Database Schema

CREATE DATABASE IF NOT EXISTS quickpay_db;
USE quickpay_db;

-- Fixed users for the two-person app
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL
);

-- Expenses table for transactions between Nilesh and Yash
CREATE TABLE IF NOT EXISTS expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    paid_by INT NOT NULL,
    split_type VARCHAR(10) NOT NULL DEFAULT 'equal',
    nilesh_share DECIMAL(10,2) DEFAULT NULL,
    yash_share DECIMAL(10,2) DEFAULT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Other',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paid_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_paid_by (paid_by)
);

-- Settlements table to record payments between the two users
-- (Settlements removed — app computes balances from expenses only)

-- Fixed user list
INSERT IGNORE INTO users (id, name) VALUES (1, 'Nilesh');
INSERT IGNORE INTO users (id, name) VALUES (2, 'Yash');