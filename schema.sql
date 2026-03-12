-- SQL Data Definition for AI Smart Expense Tracker

CREATE TABLE IF NOT EXISTS Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL, -- NULL means it's a default system category
    name VARCHAR(100) NOT NULL,
    type ENUM('expense', 'income') DEFAULT 'expense',
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description TEXT,
    transaction_date DATE NOT NULL,
    predicted_category VARCHAR(100), -- populated by AI initially
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES Categories(id) ON DELETE SET NULL
);

-- Default Application Categories
INSERT INTO Categories (name, type) VALUES ('Food & Dining', 'expense');
INSERT INTO Categories (name, type) VALUES ('Transportation', 'expense');
INSERT INTO Categories (name, type) VALUES ('Bills & Utilities', 'expense');
INSERT INTO Categories (name, type) VALUES ('Entertainment', 'expense');
INSERT INTO Categories (name, type) VALUES ('Health & Fitness', 'expense');
INSERT INTO Categories (name, type) VALUES ('Shopping', 'expense');
INSERT INTO Categories (name, type) VALUES ('Other', 'expense');
INSERT INTO Categories (name, type) VALUES ('Salary', 'income');
