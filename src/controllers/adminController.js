const { pool } = require('../config/db');

async function getDashboardStats(req, res, next) {
  try {
    const [
      [totalUsersRows], [totalHostsRows], [totalTouristsRows],
      [totalListingsRows], [verifiedListingsRows], [pendingListingsRows],
      [totalBookingsRows], [confirmedBookingsRows], [revenueRows],
      [recentBookings], [recentUsers],
    ] = await Promise.all([
      pool.execute("SELECT COUNT(*) as c FROM users WHERE role != 'admin'"),
      pool.execute("SELECT COUNT(*) as c FROM users WHERE role = 'host'"),
      pool.execute("SELECT COUNT(*) as c FROM users WHERE role = 'tourist'"),
      pool.execute('SELECT COUNT(*) as c FROM listings WHERE is_active = 1'),
      pool.execute('SELECT COUNT(*) as c FROM listings WHERE is_verified = 1 AND is_active = 1'),
      pool.execute('SELECT COUNT(*) as c FROM listings WHERE is_verified = 0 AND is_active = 1'),
      pool.execute('SELECT COUNT(*) as c FROM bookings'),
      pool.execute("SELECT COUNT(*) as c FROM bookings WHERE status = 'confirmed'"),
      pool.execute("SELECT COALESCE(SUM(total_price),0) as r FROM bookings WHERE payment_status = 'paid'"),
      pool.execute(`
        SELECT b.*, l.title as listing_title, u.name as guest_name
        FROM bookings b JOIN listings l ON b.listing_id = l.id JOIN users u ON b.guest_id = u.id
        ORDER BY b.created_at DESC LIMIT 5
      `),
      pool.execute('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'),
    ]);

    res.json({
      total_users: totalUsersRows[0].c,
      total_hosts: totalHostsRows[0].c,
      total_tourists: totalTouristsRows[0].c,
      total_listings: totalListingsRows[0].c,
      verified_listings: verifiedListingsRows[0].c,
      pending_listings: pendingListingsRows[0].c,
      total_bookings: totalBookingsRows[0].c,
      confirmed_bookings: confirmedBookingsRows[0].c,
      total_revenue: revenueRows[0].r,
      recent_bookings: recentBookings,
      recent_users: recentUsers,
    });
  } catch (err) { next(err); }
}

async function getAllUsers(req, res, next) {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (err) { next(err); }
}

async function updateUser(req, res, next) {
  try {
    const { is_active, role } = req.body;
    await pool.execute(
      'UPDATE users SET is_active = COALESCE(?, is_active), role = COALESCE(?, role) WHERE id = ?',
      [is_active !== undefined ? is_active : null, role || null, req.params.id]
    );
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, is_active FROM users WHERE id = ?',
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function getAllListings(req, res, next) {
  try {
    const [listings] = await pool.execute(`
      SELECT l.*, u.name as host_name, u.email as host_email,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image,
        (SELECT COUNT(*) FROM bookings WHERE listing_id = l.id) as booking_count
      FROM listings l JOIN users u ON l.host_id = u.id
      ORDER BY l.is_verified ASC, l.created_at DESC
    `);
    res.json(listings);
  } catch (err) { next(err); }
}

async function verifyListing(req, res, next) {
  try {
    const { is_verified, featured } = req.body;
    await pool.execute(
      'UPDATE listings SET is_verified = COALESCE(?, is_verified), featured = COALESCE(?, featured) WHERE id = ?',
      [is_verified !== undefined ? is_verified : null, featured !== undefined ? featured : null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [req.params.id]);
    res.json({ message: 'Listing updated', listing: rows[0] });
  } catch (err) { next(err); }
}

async function getAllBookings(req, res, next) {
  try {
    const [bookings] = await pool.execute(`
      SELECT b.*, l.title as listing_title, u.name as guest_name, h.name as host_name
      FROM bookings b JOIN listings l ON b.listing_id = l.id
      JOIN users u ON b.guest_id = u.id JOIN users h ON l.host_id = h.id
      ORDER BY b.created_at DESC
    `);
    res.json(bookings);
  } catch (err) { next(err); }
}

async function getRevenueStats(req, res, next) {
  try {
    const [monthly] = await pool.execute(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as bookings,
        SUM(total_price) as revenue
      FROM bookings WHERE payment_status = 'paid'
      GROUP BY month ORDER BY month DESC LIMIT 12
    `);
    res.json(monthly);
  } catch (err) { next(err); }
}

module.exports = { getDashboardStats, getAllUsers, updateUser, getAllListings, verifyListing, getAllBookings, getRevenueStats };
