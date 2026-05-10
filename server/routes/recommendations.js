const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');
router.get('/', verifyToken, async (req, res) => {
  try {
    const travelerResult = await pool.query(
      'SELECT * FROM travelers WHERE user_id = $1',
      [req.user.id]
    );
    if (travelerResult.rows.length === 0) {
      return res.status(404).json({ message: 'Traveler profile not found' });
    }
    const traveler = travelerResult.rows[0];
    const { budget_preference, preferred_type } = traveler;
    let minPrice = 0;
    let maxPrice = 999999;
    if (budget_preference === 'low') {
      maxPrice = 15000;
    } else if (budget_preference === 'medium') {
      minPrice = 10000;
      maxPrice = 30000;
    } else if (budget_preference === 'high') {
      minPrice = 25000;
    }
    let query = `
      SELECT tp.*, 
             d.name as destination_name, d.country, d.category,
             v.company_name as vendor_name,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count
      FROM travel_packages tp
      LEFT JOIN destinations d ON tp.destination_id = d.id
      LEFT JOIN vendors v ON tp.vendor_id = v.id
      LEFT JOIN reviews r ON r.package_id = tp.id
      WHERE tp.is_available = true
        AND tp.price >= $1 AND tp.price <= $2
        AND tp.available_seats > 0
    `;
    const params = [minPrice, maxPrice];
    let paramIndex = 3;
    if (preferred_type && preferred_type !== 'any') {
      query += ` AND (tp.package_type ILIKE $${paramIndex} OR d.category ILIKE $${paramIndex})`;
      params.push(`%${preferred_type}%`);
      paramIndex++;
    }
    query += ` GROUP BY tp.id, d.name, d.country, d.category, v.company_name ORDER BY avg_rating DESC LIMIT 6`;
    const result = await pool.query(query, params);
    if (result.rows.length === 0) {
      const fallback = await pool.query(
        `SELECT tp.*, 
                d.name as destination_name, d.country, d.category,
                v.company_name as vendor_name,
                COALESCE(AVG(r.rating), 0) as avg_rating,
                COUNT(b.id) as total_bookings
         FROM travel_packages tp
         LEFT JOIN destinations d ON tp.destination_id = d.id
         LEFT JOIN vendors v ON tp.vendor_id = v.id
         LEFT JOIN reviews r ON r.package_id = tp.id
         LEFT JOIN bookings b ON b.package_id = tp.id
         WHERE tp.is_available = true
         GROUP BY tp.id, d.name, d.country, d.category, v.company_name
         ORDER BY total_bookings DESC, avg_rating DESC
         LIMIT 6`
      );
      return res.json({ recommendations: fallback.rows, type: 'popular' });
    }
    res.json({ recommendations: result.rows, type: 'personalized', preferences: { budget_preference, preferred_type } });
  } catch (err) {
    console.error('Recommendations error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/estimate', async (req, res) => {
  try {
    const { num_travelers, duration_days, budget_type } = req.body;
    const baseRates = {
      low: { accommodation: 800, food: 400, transport: 300, misc: 200 },
      medium: { accommodation: 2000, food: 800, transport: 700, misc: 500 },
      high: { accommodation: 5000, food: 2000, transport: 1500, misc: 1000 }
    };
    const rates = baseRates[budget_type] || baseRates['medium'];
    const days = parseInt(duration_days) || 5;
    const travelers = parseInt(num_travelers) || 1;
    const estimate = {
      accommodation: rates.accommodation * days * travelers,
      food: rates.food * days * travelers,
      transport: rates.transport * days,
      misc: rates.misc * days,
      total: 0
    };
    estimate.total = estimate.accommodation + estimate.food + estimate.transport + estimate.misc;
    res.json({
      estimate,
      note: 'This is an approximate estimate based on typical costs.',
      currency: 'INR'
    });
  } catch (err) {
    console.error('Budget estimate error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
