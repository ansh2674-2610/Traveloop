const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');
router.get('/overview', verifyToken, isAdmin, async (req, res) => {
  try {
    const usersResult = await pool.query('SELECT COUNT(*) FROM users');
    const totalUsers = parseInt(usersResult.rows[0].count);
    const bookingsResult = await pool.query('SELECT COUNT(*) FROM bookings');
    const totalBookings = parseInt(bookingsResult.rows[0].count);
    const revenueResult = await pool.query(
      `SELECT COALESCE(SUM(total_price), 0) as total_revenue 
       FROM bookings WHERE status IN ('confirmed', 'completed')`
    );
    const totalRevenue = parseFloat(revenueResult.rows[0].total_revenue);
    const pkgsResult = await pool.query('SELECT COUNT(*) FROM travel_packages');
    const totalPackages = parseInt(pkgsResult.rows[0].count);
    const vendorsResult = await pool.query('SELECT COUNT(*) FROM vendors');
    const totalVendors = parseInt(vendorsResult.rows[0].count);
    const statusResult = await pool.query(
      `SELECT status, COUNT(*) as count FROM bookings GROUP BY status`
    );
    const destResult = await pool.query(
      `SELECT d.name, d.country, d.category, COUNT(b.id) as total_bookings, COALESCE(SUM(b.total_price), 0) as revenue
       FROM destinations d
       JOIN travel_packages tp ON tp.destination_id = d.id
       LEFT JOIN bookings b ON b.package_id = tp.id
       GROUP BY d.id, d.name, d.country, d.category
       ORDER BY total_bookings DESC
       LIMIT 5`
    );
    const monthlyResult = await pool.query(
      `SELECT TO_CHAR(booking_date, 'Mon YYYY') as month,
              COUNT(*) as bookings,
              COALESCE(SUM(total_price), 0) as revenue
       FROM bookings
       WHERE booking_date >= NOW() - INTERVAL '6 months'
       GROUP BY TO_CHAR(booking_date, 'Mon YYYY'), DATE_TRUNC('month', booking_date)
       ORDER BY DATE_TRUNC('month', booking_date)`
    );
    res.json({
      totalUsers,
      totalBookings,
      totalRevenue,
      totalPackages,
      totalVendors,
      bookingsByStatus: statusResult.rows,
      popularDestinations: destResult.rows,
      monthlyStats: monthlyResult.rows
    });
  } catch (err) {
    console.error('Analytics error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/vendor', verifyToken, async (req, res) => {
  try {
    const vendorResult = await pool.query('SELECT id FROM vendors WHERE user_id = $1', [req.user.id]);
    if (vendorResult.rows.length === 0) return res.status(404).json({ message: 'Vendor not found' });
    const vendorId = vendorResult.rows[0].id;
    const revenueResult = await pool.query(
      `SELECT COALESCE(SUM(b.total_price), 0) as total_revenue, COUNT(b.id) as total_bookings
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       WHERE tp.vendor_id = $1 AND b.status IN ('confirmed', 'completed')`,
      [vendorId]
    );
    const pendingResult = await pool.query(
      `SELECT COUNT(*) as pending
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       WHERE tp.vendor_id = $1 AND b.status = 'pending'`,
      [vendorId]
    );
    const byPackageResult = await pool.query(
      `SELECT tp.title, COUNT(b.id) as bookings, COALESCE(SUM(b.total_price), 0) as revenue
       FROM travel_packages tp
       LEFT JOIN bookings b ON b.package_id = tp.id AND b.status IN ('confirmed', 'completed')
       WHERE tp.vendor_id = $1
       GROUP BY tp.id, tp.title
       ORDER BY revenue DESC`,
      [vendorId]
    );
    const monthlyResult = await pool.query(
      `SELECT TO_CHAR(b.booking_date, 'Mon YYYY') as month,
              COUNT(b.id) as bookings,
              COALESCE(SUM(b.total_price), 0) as revenue
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       WHERE tp.vendor_id = $1 AND b.booking_date >= NOW() - INTERVAL '6 months'
       GROUP BY TO_CHAR(b.booking_date, 'Mon YYYY'), DATE_TRUNC('month', b.booking_date)
       ORDER BY DATE_TRUNC('month', b.booking_date)`,
      [vendorId]
    );
    res.json({
      totalRevenue: parseFloat(revenueResult.rows[0].total_revenue),
      totalBookings: parseInt(revenueResult.rows[0].total_bookings),
      pendingBookings: parseInt(pendingResult.rows[0].pending),
      revenueByPackage: byPackageResult.rows,
      monthlyRevenue: monthlyResult.rows
    });
  } catch (err) {
    console.error('Vendor analytics error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/traveler', verifyToken, async (req, res) => {
  try {
    const travelerResult = await pool.query('SELECT id FROM travelers WHERE user_id = $1', [req.user.id]);
    if (travelerResult.rows.length === 0) return res.status(404).json({ message: 'Traveler not found' });
    const travelerId = travelerResult.rows[0].id;
    const summaryResult = await pool.query(
      `SELECT 
         COUNT(*) as total_bookings,
         COALESCE(SUM(CASE WHEN status IN ('confirmed', 'completed') THEN total_price ELSE 0 END), 0) as total_spent,
         COALESCE(SUM(CASE WHEN status = 'pending' THEN total_price ELSE 0 END), 0) as pending_amount,
         COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_trips,
         COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_trips
       FROM bookings
       WHERE traveler_id = $1`,
      [travelerId]
    );
    const recentBookings = await pool.query(
      `SELECT b.id, b.total_price, b.status, b.travel_date, tp.title as package_title
       FROM bookings b
       JOIN travel_packages tp ON b.package_id = tp.id
       WHERE b.traveler_id = $1
       ORDER BY b.booking_date DESC LIMIT 5`,
      [travelerId]
    );
    res.json({
      ...summaryResult.rows[0],
      recentBookings: recentBookings.rows
    });
  } catch (err) {
    console.error('Traveler analytics error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
