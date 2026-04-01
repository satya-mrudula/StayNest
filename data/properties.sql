-- Properties table
CREATE TABLE properties (
  id INT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  price INT NOT NULL,
  location VARCHAR(255) NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  category VARCHAR(50) NOT NULL,
  images TEXT NOT NULL,
  description TEXT NOT NULL,
  amenities TEXT NOT NULL
);

INSERT INTO properties (id, title, price, location, rating, category, images, description, amenities) VALUES
(1, 'Sunlit 2BHK in Vizag', 2500, 'Vizag, Andhra Pradesh', 4.8, 'city', 'static/images/property-1.svg|static/images/property-2.svg|static/images/property-3.svg', 'A bright, airy home with modern finishes, rooftop access, and easy access to beach cafes.', 'WiFi|AC|Parking|Kitchen|Breakfast'),
(2, 'Luxury villa with pool', 7500, 'Goa Beachside', 4.9, 'villa', 'static/images/property-2.svg|static/images/property-4.svg|static/images/property-5.svg', 'A premium villa with private pool, garden terrace, and concierge-level comfort for the perfect getaway.', 'WiFi|Private pool|Parking|Gym|Sea view'),
(3, 'Cozy budget studio', 1800, 'Pune city center', 4.5, 'budget', 'static/images/property-3.svg|static/images/property-1.svg|static/images/property-4.svg', 'Comfortable studio near transit, cafes, and city markets—smart for fast trips and business stays.', 'WiFi|AC|Self check-in|Kitchen'),
(4, 'Skyline penthouse', 9900, 'Mumbai, Bandra', 4.9, 'luxury', 'static/images/property-5.svg|static/images/property-1.svg|static/images/property-2.svg', 'A polished penthouse with sweeping city views, marble interiors, and curated hospitality details.', 'WiFi|AC|Parking|Elevator|24/7 host');
