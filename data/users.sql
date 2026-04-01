-- Users table
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL
);

INSERT INTO users (id, name, email, password_hash, created_at) VALUES
(1, 'Riya Sharma', 'riya@example.com', '$2b$12$examplehash', '2026-04-01 10:00:00');
