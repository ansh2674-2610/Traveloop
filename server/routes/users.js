const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');
router.get('/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get users error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, phone, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    const user = result.rows[0];
    if (user.role === 'traveler') {
      const tResult = await pool.query('SELECT * FROM travelers WHERE user_id = $1', [req.user.id]);
      if (tResult.rows.length > 0) user.travelerInfo = tResult.rows[0];
    } else if (user.role === 'vendor') {
      const vResult = await pool.query('SELECT * FROM vendors WHERE user_id = $1', [req.user.id]);
      if (vResult.rows.length > 0) user.vendorInfo = vResult.rows[0];
    }
    res.json(user);
  } catch (err) {
    console.error('Get profile error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const result = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone) WHERE id = $3 RETURNING id, name, email, role, phone',
      [name, phone, req.user.id]
    );
    if (req.user.role === 'traveler') {
      const { budget_preference, preferred_type } = req.body;
      if (budget_preference || preferred_type) {
        await pool.query(
          'UPDATE travelers SET budget_preference = COALESCE($1, budget_preference), preferred_type = COALESCE($2, preferred_type) WHERE user_id = $3',
          [budget_preference, preferred_type, req.user.id]
        );
      }
    }
    if (req.user.role === 'vendor') {
      const { company_name, description } = req.body;
      if (company_name || description) {
        await pool.query(
          'UPDATE vendors SET company_name = COALESCE($1, company_name), description = COALESCE($2, description) WHERE user_id = $3',
          [company_name, description, req.user.id]
        );
      }
    }
    res.json({ message: 'Profile updated', user: result.rows[0] });
  } catch (err) {
    console.error('Update profile error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Delete user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/vendors/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.*, u.name, u.email, u.phone, u.created_at,
              COUNT(tp.id) as total_packages
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       LEFT JOIN travel_packages tp ON tp.vendor_id = v.id
       GROUP BY v.id, u.name, u.email, u.phone, u.created_at
       ORDER BY u.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get vendors error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/vendors/:id/verify', verifyToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE vendors SET verified = NOT verified WHERE id = $1 RETURNING *',
      [id]
    );
    res.json({ message: 'Vendor status updated', vendor: result.rows[0] });
  } catch (err) {
    console.error('Verify vendor error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
