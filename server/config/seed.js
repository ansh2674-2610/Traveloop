const pool = require('./db');
const bcrypt = require('bcryptjs');
const seedData = async () => {
  try {
    console.log('Starting data seed...');
    const userCheck = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) > 0) {
      console.log('Data already seeded, skipping...');
      return;
    }
    const password = await bcrypt.hash('password123', 10);
    const adminResult = await pool.query(
      `INSERT INTO users (name, email, password, role, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Admin User', 'admin@travelloop.com', password, 'admin', '9000000001']
    );
    const vendor1Result = await pool.query(
      `INSERT INTO users (name, email, password, role, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Raj Travels', 'raj@vendor.com', password, 'vendor', '9000000002']
    );
    const vendor2Result = await pool.query(
      `INSERT INTO users (name, email, password, role, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Priya Tours', 'priya@vendor.com', password, 'vendor', '9000000003']
    );
    const traveler1Result = await pool.query(
      `INSERT INTO users (name, email, password, role, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Arjun Sharma', 'arjun@traveler.com', password, 'traveler', '9000000004']
    );
    const traveler2Result = await pool.query(
      `INSERT INTO users (name, email, password, role, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Sneha Patel', 'sneha@traveler.com', password, 'traveler', '9000000005']
    );
    const v1 = await pool.query(
      `INSERT INTO vendors (user_id, company_name, description, verified) VALUES ($1, $2, $3, $4) RETURNING id`,
      [vendor1Result.rows[0].id, 'Raj Travels & Tours', 'Specializing in adventure and mountain tours across India', true]
    );
    const v2 = await pool.query(
      `INSERT INTO vendors (user_id, company_name, description, verified) VALUES ($1, $2, $3, $4) RETURNING id`,
      [vendor2Result.rows[0].id, 'Priya Holiday Packages', 'Beach and leisure holiday specialists', true]
    );
    const t1 = await pool.query(
      `INSERT INTO travelers (user_id, budget_preference, preferred_type) VALUES ($1, $2, $3) RETURNING id`,
      [traveler1Result.rows[0].id, 'medium', 'adventure']
    );
    const t2 = await pool.query(
      `INSERT INTO travelers (user_id, budget_preference, preferred_type) VALUES ($1, $2, $3) RETURNING id`,
      [traveler2Result.rows[0].id, 'high', 'beach']
    );
    const dest1 = await pool.query(
      `INSERT INTO destinations (name, country, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Manali', 'India', 'A hill station in Himachal Pradesh known for snow-capped peaks and adventure sports.', '', 'mountains']
    );
    const dest2 = await pool.query(
      `INSERT INTO destinations (name, country, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Goa', 'India', 'India\'s beach paradise with golden sands, vibrant nightlife, and Portuguese heritage.', '', 'beach']
    );
    const dest3 = await pool.query(
      `INSERT INTO destinations (name, country, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Kerala', 'India', 'God\'s own country - backwaters, hill stations, and Ayurveda retreats.', '', 'nature']
    );
    const dest4 = await pool.query(
      `INSERT INTO destinations (name, country, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Rajasthan', 'India', 'Land of kings with majestic forts, deserts, and royal heritage.', '', 'culture']
    );
    const dest5 = await pool.query(
      `INSERT INTO destinations (name, country, description, image_url, category) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Leh-Ladakh', 'India', 'Remote high-altitude desert with stunning landscapes and Buddhist monasteries.', '', 'adventure']
    );
    const pkg1 = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [v1.rows[0].id, dest1.rows[0].id, 'Manali Adventure Package', '7-day adventure trip covering Solang Valley, Rohtang Pass, and river rafting', 12500, 7, 15, 12, 'adventure', '']
    );
    const pkg2 = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [v2.rows[0].id, dest2.rows[0].id, 'Goa Beach Holiday', '5-day Goa holiday with hotel stay, beach tours, and water sports', 18000, 5, 20, 15, 'beach', '']
    );
    const pkg3 = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [v1.rows[0].id, dest3.rows[0].id, 'Kerala Backwaters Tour', '6-day Kerala tour with houseboat stay, Munnar hills, and Kovalam beach', 22000, 6, 12, 10, 'nature', '']
    );
    const pkg4 = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [v2.rows[0].id, dest4.rows[0].id, 'Rajasthan Heritage Tour', '8-day royal Rajasthan with Jaipur, Jodhpur, Jaisalmer and camel safari', 28000, 8, 18, 14, 'culture', '']
    );
    const pkg5 = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [v1.rows[0].id, dest5.rows[0].id, 'Ladakh Expedition', '10-day Leh-Ladakh bike/jeep expedition with monastery visits and Pangong Lake', 35000, 10, 10, 6, 'adventure', '']
    );
    await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5)`,
      [pkg1.rows[0].id, 1, 'Arrival in Manali', 'Arrive and check-in to hotel. Rest and evening walk at Mall Road', 'Mall Road walk, local market visit']
    );
    await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5)`,
      [pkg1.rows[0].id, 2, 'Solang Valley', 'Full day at Solang Valley for snow activities and zipline', 'Skiing, Zipline, Snow tubing, Paragliding']
    );
    await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5)`,
      [pkg1.rows[0].id, 3, 'Rohtang Pass', 'Day trip to Rohtang Pass (snow point) - subject to permit', 'Snow activities, Photography, Scenic views']
    );
    await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5)`,
      [pkg2.rows[0].id, 1, 'Arrival in Goa', 'Arrive at Goa airport/station. Transfer to hotel. Evening at Baga Beach', 'Baga Beach, Sunset view, Dinner at beach shack']
    );
    await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5)`,
      [pkg2.rows[0].id, 2, 'North Goa Tour', 'Explore famous North Goa beaches and heritage spots', 'Calangute, Anjuna, Fort Aguada, Chapora Fort']
    );
    const booking1 = await pool.query(
      `INSERT INTO bookings (traveler_id, package_id, num_travelers, total_price, status, travel_date, special_requests) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [t1.rows[0].id, pkg1.rows[0].id, 2, 25000, 'confirmed', '2026-06-15', 'Need vegetarian meals']
    );
    const booking2 = await pool.query(
      `INSERT INTO bookings (traveler_id, package_id, num_travelers, total_price, status, travel_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [t2.rows[0].id, pkg2.rows[0].id, 3, 54000, 'confirmed', '2026-07-10']
    );
    const booking3 = await pool.query(
      `INSERT INTO bookings (traveler_id, package_id, num_travelers, total_price, status, travel_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [t1.rows[0].id, pkg3.rows[0].id, 2, 44000, 'pending', '2026-08-01']
    );
    await pool.query(
      `INSERT INTO invoices (booking_id, invoice_number, amount, paid) VALUES ($1, $2, $3, $4)`,
      [booking1.rows[0].id, 'INV-2026-001', 25000, true]
    );
    await pool.query(
      `INSERT INTO invoices (booking_id, invoice_number, amount, paid) VALUES ($1, $2, $3, $4)`,
      [booking2.rows[0].id, 'INV-2026-002', 54000, true]
    );
    await pool.query(
      `INSERT INTO invoices (booking_id, invoice_number, amount, paid) VALUES ($1, $2, $3, $4)`,
      [booking3.rows[0].id, 'INV-2026-003', 44000, false]
    );
    await pool.query(
      `INSERT INTO reviews (booking_id, traveler_id, package_id, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
      [booking1.rows[0].id, t1.rows[0].id, pkg1.rows[0].id, 5, 'Amazing experience! The Manali trip was well-organized and memorable.']
    );
    await pool.query(
      `INSERT INTO reviews (booking_id, traveler_id, package_id, rating, comment) VALUES ($1, $2, $3, $4, $5)`,
      [booking2.rows[0].id, t2.rows[0].id, pkg2.rows[0].id, 4, 'Great Goa trip! Hotel was nice and the beach activities were fun.']
    );
    console.log('Demo data seeded successfully!');
    console.log('');
    console.log('Demo Login Credentials:');
    console.log('  Admin:    admin@travelloop.com   / password123');
    console.log('  Vendor 1: raj@vendor.com         / password123');
    console.log('  Vendor 2: priya@vendor.com       / password123');
    console.log('  Traveler: arjun@traveler.com     / password123');
    console.log('  Traveler: sneha@traveler.com     / password123');
  } catch (err) {
    console.error('Error seeding data:', err.message);
    throw err;
  }
};
module.exports = seedData;
