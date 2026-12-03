# PGHub — PHP & MySQL Reference Backend Setup

The live running PGHub web application uses **React + TypeScript + Tailwind CSS + Firebase Auth & Firestore** for instant cloud persistence in AI Studio.

For local college deployment on **XAMPP / LAMP / MAMP** with PHP 8.1+ and MySQL 8+:

1. Import `/backend-php/database.sql` into MySQL (`mysql -u root -p < database.sql` or via phpMyAdmin).
2. Set environment variables `PGHUB_DB_HOST`, `PGHUB_DB_NAME`, `PGHUB_DB_USER`, and `PGHUB_DB_PASS` (or update defaults in `config/db.php`).
3. Serve `/backend-php` via Apache/Nginx or `php -S localhost:8000 -t backend-php`.
4. Available REST endpoints:
   - `POST /api/auth.php?action=register|login|logout` (bcrypt password hashing + PHP sessions)
   - `GET|POST|DELETE /api/listings.php` (search, filter by city/type/rent, create & delete PG listings)
   - `GET|POST|DELETE /api/favorites.php` (user wishlists)
   - `GET|POST /api/inquiries.php` (owner booking inquiries)
