const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');
router.post('/', verifyToken, async (req, res) => {
  try {
    const { booking_id, package_id, rating, comment } = req.body;
    if (!booking_id || !rating) {
      return res.status(400).json({ message: 'Booking ID and rating are required' });
    }
    const travelerResult = await pool.query('SELECT id FROM travelers WHERE user_id = $1', [req.user.id]);
    if (travelerResult.rows.length === 0) return res.status(403).json({ message: 'Only travelers can leave reviews' });
    const travelerId = travelerResult.rows[0].id;
    const existing = await pool.query(
      'SELECT id FROM reviews WHERE booking_id = $1 AND traveler_id = $2',
      [booking_id, travelerId]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'You already reviewed this booking' });
    }
    const result = await pool.query(
      `INSERT INTO reviews (booking_id, traveler_id, package_id, rating, comment) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking_id, travelerId, package_id, rating, comment]
    );
    res.status(201).json({ message: 'Review added', review: result.rows[0] });
  } catch (err) {
    console.error('Add review error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/package/:packageId', async (req, res) => {
  try {
    const { packageId } = req.params;
    const result = await pool.query(
      `SELECT r.*, u.name as traveler_name
       FROM reviews r
       JOIN travelers t ON r.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE r.package_id = $1
       ORDER BY r.created_at DESC`,
      [packageId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get reviews error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
