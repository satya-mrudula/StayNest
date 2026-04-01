-- Bookings table
CREATE TABLE bookings (
  id INT PRIMARY KEY,
  user_id INT NOT NULL,
  property_id INT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  total_price INT NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (property_id) REFERENCES properties(id)
);

INSERT INTO bookings (id, user_id, property_id, check_in, check_out, total_price, created_at) VALUES
(1, 1, 2, '2026-04-15', '2026-04-18', 22500, '2026-04-01 11:15:00');
