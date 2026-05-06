const { getDatabase } = require('../config/db');

function getDashboardStats(req, res, next) {
  try {
    const db = getDatabase();
    const stats = {
      total_users: db.prepare("SELECT COUNT(*) as c FROM users WHERE role != 'admin'").get().c,
      total_hosts: db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'host'").get().c,
      total_tourists: db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'tourist'").get().c,
      total_listings: db.prepare('SELECT COUNT(*) as c FROM listings WHERE is_active = 1').get().c,
      verified_listings: db.prepare('SELECT COUNT(*) as c FROM listings WHERE is_verified = 1 AND is_active = 1').get().c,
      pending_listings: db.prepare('SELECT COUNT(*) as c FROM listings WHERE is_verified = 0 AND is_active = 1').get().c,
      total_bookings: db.prepare('SELECT COUNT(*) as c FROM bookings').get().c,
      confirmed_bookings: db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'confirmed'").get().c,
      total_revenue: db.prepare("SELECT COALESCE(SUM(total_price),0) as r FROM bookings WHERE payment_status = 'paid'").get().r,
      recent_bookings: db.prepare(`
        SELECT b.*, l.title as listing_title, u.name as guest_name
        FROM bookings b JOIN listings l ON b.listing_id = l.id JOIN users u ON b.guest_id = u.id
        ORDER BY b.created_at DESC LIMIT 5
      `).all(),
      recent_users: db.prepare('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5').all(),
    };
    res.json(stats);
  } catch (err) { next(err); }
}

function getAllUsers(req, res, next) {
  try {
    const db = getDatabase();
    const users = db.prepare('SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY created_at DESC').all();
    res.json(users);
  } catch (err) { next(err); }
}

function updateUser(req, res, next) {
  try {
    const db = getDatabase();
    const { is_active, role } = req.body;
    db.prepare('UPDATE users SET is_active = COALESCE(?, is_active), role = COALESCE(?, role) WHERE id = ?')
      .run(is_active !== undefined ? is_active : null, role || null, req.params.id);
    res.json(db.prepare('SELECT id, name, email, role, is_active FROM users WHERE id = ?').get(req.params.id));
  } catch (err) { next(err); }
}

function getAllListings(req, res, next) {
  try {
    const db = getDatabase();
    const listings = db.prepare(`
      SELECT l.*, u.name as host_name, u.email as host_email,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image,
        (SELECT COUNT(*) FROM bookings WHERE listing_id = l.id) as booking_count
      FROM listings l JOIN users u ON l.host_id = u.id
      ORDER BY l.is_verified ASC, l.created_at DESC
    `).all();
    res.json(listings);
  } catch (err) { next(err); }
}

function verifyListing(req, res, next) {
  try {
    const db = getDatabase();
    const { is_verified, featured } = req.body;
    db.prepare('UPDATE listings SET is_verified = COALESCE(?, is_verified), featured = COALESCE(?, featured) WHERE id = ?')
      .run(is_verified !== undefined ? is_verified : null, featured !== undefined ? featured : null, req.params.id);
    res.json({ message: 'Listing updated', listing: db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id) });
  } catch (err) { next(err); }
}

function getAllBookings(req, res, next) {
  try {
    const db = getDatabase();
    const bookings = db.prepare(`
      SELECT b.*, l.title as listing_title, u.name as guest_name, h.name as host_name
      FROM bookings b JOIN listings l ON b.listing_id = l.id
      JOIN users u ON b.guest_id = u.id JOIN users h ON l.host_id = h.id
      ORDER BY b.created_at DESC
    `).all();
    res.json(bookings);
  } catch (err) { next(err); }
}

function getRevenueStats(req, res, next) {
  try {
    const db = getDatabase();
    const monthly = db.prepare(`
      SELECT strftime('%Y-%m', created_at) as month,
        COUNT(*) as bookings,
        SUM(total_price) as revenue
      FROM bookings WHERE payment_status = 'paid'
      GROUP BY month ORDER BY month DESC LIMIT 12
    `).all();
    res.json(monthly);
  } catch (err) { next(err); }
}

module.exports = { getDashboardStats, getAllUsers, updateUser, getAllListings, verifyListing, getAllBookings, getRevenueStats };
