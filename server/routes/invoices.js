const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');
router.get('/:bookingId', verifyToken, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const result = await pool.query(
      `SELECT i.*,
              b.num_travelers, b.travel_date, b.status as booking_status, b.special_requests,
              tp.title as package_title, tp.price as per_person_price, tp.duration_days,
              d.name as destination_name, d.country,
              v.company_name as vendor_name,
              u.name as traveler_name, u.email as traveler_email, u.phone as traveler_phone
       FROM invoices i
       JOIN bookings b ON i.booking_id = b.id
       JOIN travel_packages tp ON b.package_id = tp.id
       LEFT JOIN destinations d ON tp.destination_id = d.id
       JOIN vendors v ON tp.vendor_id = v.id
       JOIN travelers t ON b.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE i.booking_id = $1`,
      [bookingId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get invoice error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/number/:invoiceNumber', verifyToken, async (req, res) => {
  try {
    const { invoiceNumber } = req.params;
    const result = await pool.query(
      `SELECT i.*,
              b.num_travelers, b.travel_date, b.status as booking_status,
              tp.title as package_title, tp.price as per_person_price, tp.duration_days,
              d.name as destination_name, d.country,
              v.company_name as vendor_name,
              u.name as traveler_name, u.email as traveler_email
       FROM invoices i
       JOIN bookings b ON i.booking_id = b.id
       JOIN travel_packages tp ON b.package_id = tp.id
       LEFT JOIN destinations d ON tp.destination_id = d.id
       JOIN vendors v ON tp.vendor_id = v.id
       JOIN travelers t ON b.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE i.invoice_number = $1`,
      [invoiceNumber]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get invoice by number error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
