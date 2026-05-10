const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, isAdmin, isVendor } = require('../middleware/auth');
router.get('/my', verifyToken, async (req, res) => {
  try {
    const travelerResult = await pool.query('SELECT id FROM travelers WHERE user_id = $1', [req.user.id]);
    if (travelerResult.rows.length === 0) return res.status(404).json({ message: 'Traveler not found' });
    const travelerId = travelerResult.rows[0].id;
    const result = await pool.query(
      `SELECT b.*, 
              tp.title as package_title, tp.price as package_price, tp.duration_days, tp.image_url,
              d.name as destination_name, d.country,
              v.company_name as vendor_name,
              i.invoice_number, i.paid, i.id as invoice_id
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       LEFT JOIN destinations d ON tp.destination_id = d.id
       LEFT JOIN vendors v ON tp.vendor_id = v.id
       LEFT JOIN invoices i ON i.booking_id = b.id
       WHERE b.traveler_id = $1
       ORDER BY b.booking_date DESC`,
      [travelerId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get my bookings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/vendor/requests', verifyToken, isVendor, async (req, res) => {
  try {
    const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
    const vendorId = vendorResult.rows[0].id;
    const result = await pool.query(
      `SELECT b.*, 
              tp.title as package_title, tp.price as package_price,
              u.name as traveler_name, u.email as traveler_email, u.phone as traveler_phone
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       JOIN travelers t ON b.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE tp.vendor_id = $1
       ORDER BY b.booking_date DESC`,
      [vendorId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get vendor bookings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*,
              tp.title as package_title,
              u.name as traveler_name, u.email as traveler_email,
              v.company_name as vendor_name
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       JOIN travelers t ON b.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       JOIN vendors v ON tp.vendor_id = v.id
       ORDER BY b.booking_date DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get all bookings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/', verifyToken, async (req, res) => {
  try {
    const { package_id, num_travelers, travel_date, special_requests } = req.body;
    if (!package_id || !num_travelers || !travel_date) {
      return res.status(400).json({ message: 'Package, number of travelers, and travel date are required' });
    }
    const travelerResult = await pool.query('SELECT id FROM travelers WHERE user_id = $1', [req.user.id]);
    if (travelerResult.rows.length === 0) return res.status(403).json({ message: 'Only travelers can make bookings' });
    const travelerId = travelerResult.rows[0].id;
    const pkgResult = await pool.query('SELECT * FROM travel_packages WHERE id = $1 AND is_available = true', [package_id]);
    if (pkgResult.rows.length === 0) return res.status(404).json({ message: 'Package not found or unavailable' });
    const pkg = pkgResult.rows[0];
    if (pkg.available_seats < num_travelers) {
      return res.status(400).json({ message: `Only ${pkg.available_seats} seats available` });
    }
    const totalPrice = pkg.price * num_travelers;
    const bookingResult = await pool.query(
      `INSERT INTO bookings (traveler_id, package_id, num_travelers, total_price, travel_date, special_requests)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [travelerId, package_id, num_travelers, totalPrice, travel_date, special_requests || null]
    );
    const booking = bookingResult.rows[0];
    await pool.query(
      'UPDATE travel_packages SET available_seats = available_seats - $1 WHERE id = $2',
      [num_travelers, package_id]
    );
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(booking.id).padStart(4, '0')}`;
    await pool.query(
      `INSERT INTO invoices (booking_id, invoice_number, amount) VALUES ($1, $2, $3)`,
      [booking.id, invoiceNumber, totalPrice]
    );
    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (err) {
    console.error('Create booking error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/:id/status', verifyToken, isVendor, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['confirmed', 'rejected', 'completed'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const result = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Booking not found' });
    if (status === 'rejected') {
      const booking = result.rows[0];
      await pool.query(
        'UPDATE travel_packages SET available_seats = available_seats + $1 WHERE id = $2',
        [booking.num_travelers, booking.package_id]
      );
    }
    res.json({ message: `Booking ${status}`, booking: result.rows[0] });
  } catch (err) {
    console.error('Update booking status error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/:id/cancel', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const bookingResult = await pool.query('SELECT * FROM bookings WHERE id = $1', [id]);
    if (bookingResult.rows.length === 0) return res.status(404).json({ message: 'Booking not found' });
    const booking = bookingResult.rows[0];
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }
    await pool.query('UPDATE bookings SET status = $1 WHERE id = $2', ['cancelled', id]);
    await pool.query(
      'UPDATE travel_packages SET available_seats = available_seats + $1 WHERE id = $2',
      [booking.num_travelers, booking.package_id]
    );
    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    console.error('Cancel booking error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
