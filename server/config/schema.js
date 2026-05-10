const pool = require('./db');
const createTables = async () => {
  const query = `
    -- Users table (base for all roles)
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL CHECK (role IN ('traveler', 'vendor', 'admin')),
      phone VARCHAR(20),
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Vendors table (extends users)
    CREATE TABLE IF NOT EXISTS vendors (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      company_name VARCHAR(150),
      description TEXT,
      verified BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Travelers table (extends users)
    CREATE TABLE IF NOT EXISTS travelers (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      budget_preference VARCHAR(20) DEFAULT 'medium' CHECK (budget_preference IN ('low', 'medium', 'high')),
      preferred_type VARCHAR(50) DEFAULT 'any',
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Destinations table
    CREATE TABLE IF NOT EXISTS destinations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      country VARCHAR(100) NOT NULL,
      description TEXT,
      image_url VARCHAR(500),
      category VARCHAR(50) DEFAULT 'general',
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Travel packages table
    CREATE TABLE IF NOT EXISTS travel_packages (
      id SERIAL PRIMARY KEY,
      vendor_id INT REFERENCES vendors(id) ON DELETE CASCADE,
      destination_id INT REFERENCES destinations(id) ON DELETE SET NULL,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      price DECIMAL(10, 2) NOT NULL,
      duration_days INT NOT NULL,
      max_seats INT DEFAULT 10,
      available_seats INT DEFAULT 10,
      package_type VARCHAR(50) DEFAULT 'standard',
      is_available BOOLEAN DEFAULT TRUE,
      image_url VARCHAR(500),
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Bookings table
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      traveler_id INT REFERENCES travelers(id) ON DELETE CASCADE,
      package_id INT REFERENCES travel_packages(id) ON DELETE CASCADE,
      num_travelers INT NOT NULL DEFAULT 1,
      total_price DECIMAL(10, 2) NOT NULL,
      status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'completed')),
      booking_date TIMESTAMP DEFAULT NOW(),
      travel_date DATE,
      special_requests TEXT
    );
    -- Invoices table
    CREATE TABLE IF NOT EXISTS invoices (
      id SERIAL PRIMARY KEY,
      booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
      invoice_number VARCHAR(50) UNIQUE NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      issued_at TIMESTAMP DEFAULT NOW(),
      paid BOOLEAN DEFAULT FALSE
    );
    -- Itineraries table
    CREATE TABLE IF NOT EXISTS itineraries (
      id SERIAL PRIMARY KEY,
      package_id INT REFERENCES travel_packages(id) ON DELETE CASCADE,
      day_number INT NOT NULL,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      activities TEXT
    );
    -- Reviews table
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
      traveler_id INT REFERENCES travelers(id) ON DELETE CASCADE,
      package_id INT REFERENCES travel_packages(id) ON DELETE CASCADE,
      rating INT CHECK (rating >= 1 AND rating <= 5),
      comment TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    -- Indexes for performance
    CREATE INDEX IF NOT EXISTS idx_bookings_traveler ON bookings(traveler_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_package ON bookings(package_id);
    CREATE INDEX IF NOT EXISTS idx_packages_vendor ON travel_packages(vendor_id);
    CREATE INDEX IF NOT EXISTS idx_packages_destination ON travel_packages(destination_id);
  `;
  try {
    await pool.query(query);
    console.log('All tables created successfully');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    throw err;
  }
};
module.exports = createTables;
