-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL
);

INSERT INTO users (id, name, email, password_hash, created_at) VALUES
(1, 'admin', 'admin@example.com', 'admin123', '2026-04-01 10:00:00'),
(2, 'mrudula', 'mrudula@example.com', 'mrudula123', '2026-04-01 12:00:00');m
