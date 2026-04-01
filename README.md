# StayNest | House Rental App

A simple Airbnb-style house rental prototype built with HTML, CSS, and JavaScript.

## Features
- Clean, spacious rental search homepage
- Minimal top navbar with search input and login action
- Horizontal category filters with icons
- Large image-forward property cards with hover zoom
- Soft beige + pink aesthetic palette
- Property detail page with gallery, amenities, and booking panel
- Map view toggle using embedded Google Maps
- Sample dataset available in CSV and SQL formats

## Files
- `index.html` — Airbnb-style search homepage
- `property.html` — property detail page with booking panel
- `styles.css` — app styling and responsive layout
- `app.js` — property list rendering, search, filter, and detail logic
- `data/properties.csv` — sample properties dataset for Excel
- `data/properties.sql` — sample MySQL schema for properties
- `data/users.sql` — sample MySQL users table
- `data/bookings.sql` — sample MySQL bookings table
- `static/images/` — visual SVG placeholders for the rental UI

## How to use
1. Open `index.html` in your browser.
2. Search by city, type, or price.
3. Use the category pills to filter stays.
4. Click a property card to open `property.html?id=X`.
5. Select dates on the detail page to calculate booking total.

## Notes
- Use `data/properties.csv` to show Excel-friendly sample data.
- Use `data/*.sql` files to show how the database tables would be structured in MySQL.
- This app is designed for a polished front-end demo, not production booking handling.
