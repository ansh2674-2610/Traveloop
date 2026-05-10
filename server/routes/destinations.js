const express = require('express');
const router = express.Router();
const pool = require('../config/db');
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, COUNT(tp.id) as package_count
       FROM destinations d
       LEFT JOIN travel_packages tp ON tp.destination_id = d.id AND tp.is_available = true
       GROUP BY d.id
       ORDER BY package_count DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get destinations error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM destinations WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Destination not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get destination error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
