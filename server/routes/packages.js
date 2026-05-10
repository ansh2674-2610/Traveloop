const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, isVendor, isAdmin } = require('../middleware/auth');
router.get('/', async (req, res) => {
  try {
    const { search, type, min_price, max_price, destination } = req.query;
    let query = `
      SELECT tp.*, 
             d.name as destination_name, d.country, d.category as destination_category,
             v.company_name as vendor_name,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count
      FROM travel_packages tp
      LEFT JOIN destinations d ON tp.destination_id = d.id
      LEFT JOIN vendors v ON tp.vendor_id = v.id
      LEFT JOIN reviews r ON r.package_id = tp.id
      WHERE tp.is_available = true
    `;
    const params = [];
    let paramIndex = 1;
    if (search) {
      query += ` AND (tp.title ILIKE $${paramIndex} OR d.name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (type) {
      query += ` AND tp.package_type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }
    if (min_price) {
      query += ` AND tp.price >= $${paramIndex}`;
      params.push(min_price);
      paramIndex++;
    }
    if (max_price) {
      query += ` AND tp.price <= $${paramIndex}`;
      params.push(max_price);
      paramIndex++;
    }
    if (destination) {
      query += ` AND d.name ILIKE $${paramIndex}`;
      params.push(`%${destination}%`);
      paramIndex++;
    }
    query += ` GROUP BY tp.id, d.name, d.country, d.category, v.company_name ORDER BY tp.created_at DESC`;
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get packages error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pkgResult = await pool.query(
      `SELECT tp.*, 
              d.name as destination_name, d.country, d.description as destination_desc, d.category as destination_category,
              v.company_name as vendor_name, v.description as vendor_desc,
              COALESCE(AVG(r.rating), 0) as avg_rating,
              COUNT(r.id) as review_count
       FROM travel_packages tp
       LEFT JOIN destinations d ON tp.destination_id = d.id
       LEFT JOIN vendors v ON tp.vendor_id = v.id
       LEFT JOIN reviews r ON r.package_id = tp.id
       WHERE tp.id = $1
       GROUP BY tp.id, d.name, d.country, d.description, d.category, v.company_name, v.description`,
      [id]
    );
    if (pkgResult.rows.length === 0) {
      return res.status(404).json({ message: 'Package not found' });
    }
    const itineraryResult = await pool.query(
      'SELECT * FROM itineraries WHERE package_id = $1 ORDER BY day_number',
      [id]
    );
    const reviewsResult = await pool.query(
      `SELECT r.*, u.name as traveler_name 
       FROM reviews r
       JOIN travelers t ON r.traveler_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE r.package_id = $1
       ORDER BY r.created_at DESC`,
      [id]
    );
    res.json({
      package: pkgResult.rows[0],
      itinerary: itineraryResult.rows,
      reviews: reviewsResult.rows
    });
  } catch (err) {
    console.error('Get package error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/vendor/my', verifyToken, isVendor, async (req, res) => {
  try {
    const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
    const vendorId = vendorResult.rows[0].id;
    const result = await pool.query(
      `SELECT tp.*, d.name as destination_name, d.country,
              COUNT(b.id) as total_bookings
       FROM travel_packages tp
       LEFT JOIN destinations d ON tp.destination_id = d.id
       LEFT JOIN bookings b ON b.package_id = tp.id
       WHERE tp.vendor_id = $1
       GROUP BY tp.id, d.name, d.country
       ORDER BY tp.created_at DESC`,
      [vendorId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get vendor packages error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/', verifyToken, isVendor, async (req, res) => {
  try {
    const { destination_id, title, description, price, duration_days, max_seats, package_type, image_url } = req.body;
    if (!title || !price || !duration_days) {
      return res.status(400).json({ message: 'Title, price, and duration are required' });
    }
    const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
    const vendorId = vendorResult.rows[0].id;
    const seats = max_seats || 10;
    const result = await pool.query(
      `INSERT INTO travel_packages (vendor_id, destination_id, title, description, price, duration_days, max_seats, available_seats, package_type, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9) RETURNING *`,
      [vendorId, destination_id || null, title, description, price, duration_days, seats, package_type || 'standard', image_url || '']
    );
    res.status(201).json({ message: 'Package created successfully', package: result.rows[0] });
  } catch (err) {
    console.error('Create package error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/:id', verifyToken, isVendor, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, duration_days, max_seats, available_seats, package_type, image_url, is_available, destination_id } = req.body;
    const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
    const vendorId = vendorResult.rows[0].id;
    const pkgCheck = await pool.query('SELECT id FROM travel_packages WHERE id = $1 AND vendor_id = $2', [id, vendorId]);
    if (pkgCheck.rows.length === 0) return res.status(403).json({ message: 'Not authorized to edit this package' });
    const result = await pool.query(
      `UPDATE travel_packages SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        duration_days = COALESCE($4, duration_days),
        max_seats = COALESCE($5, max_seats),
        available_seats = COALESCE($6, available_seats),
        package_type = COALESCE($7, package_type),
        image_url = COALESCE($8, image_url),
        is_available = COALESCE($9, is_available),
        destination_id = COALESCE($10, destination_id)
       WHERE id = $11 RETURNING *`,
      [title, description, price, duration_days, max_seats, available_seats, package_type, image_url, is_available, destination_id, id]
    );
    res.json({ message: 'Package updated', package: result.rows[0] });
  } catch (err) {
    console.error('Update package error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.delete('/:id', verifyToken, isVendor, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== 'admin') {
      const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
      if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
      const vendorId = vendorResult.rows[0].id;
      const pkgCheck = await pool.query('SELECT id FROM travel_packages WHERE id = $1 AND vendor_id = $2', [id, vendorId]);
      if (pkgCheck.rows.length === 0) return res.status(403).json({ message: 'Not authorized' });
    }
    await pool.query('DELETE FROM travel_packages WHERE id = $1', [id]);
    res.json({ message: 'Package deleted successfully' });
  } catch (err) {
    console.error('Delete package error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.post('/:id/itinerary', verifyToken, isVendor, async (req, res) => {
  try {
    const { id } = req.params;
    const { day_number, title, description, activities } = req.body;
    const result = await pool.query(
      `INSERT INTO itineraries (package_id, day_number, title, description, activities) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, day_number, title, description, activities]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Add itinerary error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
