const { pool } = require('../config/db');

async function checkAvailability(listingId, checkIn, checkOut, excludeBookingId = null) {
  let query = `SELECT id FROM bookings WHERE listing_id = ? AND status != 'cancelled'
    AND NOT (check_out <= ? OR check_in >= ?)`;
  const params = [listingId, checkIn, checkOut];
  if (excludeBookingId) { query += ' AND id != ?'; params.push(excludeBookingId); }
  const [rows] = await pool.execute(query, params);
  return rows[0];
}

async function createBooking(req, res, next) {
  try {
    const { listing_id, check_in, check_out, guests, special_requests } = req.body;
    if (!listing_id || !check_in || !check_out || !guests) {
      return res.status(400).json({ error: 'listing_id, check_in, check_out, guests are required' });
    }
    const [listingRows] = await pool.execute(
      'SELECT * FROM listings WHERE id = ? AND is_active = 1 AND is_verified = 1',
      [listing_id]
    );
    const listing = listingRows[0];
    if (!listing) return res.status(404).json({ error: 'Listing not found or not available' });
    if (guests > listing.max_guests) {
      return res.status(400).json({ error: `Max guests for this listing is ${listing.max_guests}` });
    }

    const conflict = await checkAvailability(listing_id, check_in, check_out);
    if (conflict) return res.status(409).json({ error: 'Listing is not available for selected dates' });

    const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
    if (nights < 1) return res.status(400).json({ error: 'Invalid dates' });
    const total_price = nights * listing.price_per_night;

    const [result] = await pool.execute(`
      INSERT INTO bookings (listing_id, guest_id, check_in, check_out, guests, total_price, special_requests)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [listing_id, req.user.id, check_in, check_out, guests, total_price, special_requests || null]);

    const [rows] = await pool.execute('SELECT * FROM bookings WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function getUserBookings(req, res, next) {
  try {
    const [bookings] = await pool.execute(`
      SELECT b.*, l.title as listing_title, l.location, l.type,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as listing_image
      FROM bookings b JOIN listings l ON b.listing_id = l.id
      WHERE b.guest_id = ? ORDER BY b.created_at DESC
    `, [req.user.id]);
    res.json(bookings);
  } catch (err) { next(err); }
}

async function getHostBookings(req, res, next) {
  try {
    const [bookings] = await pool.execute(`
      SELECT b.*, l.title as listing_title, l.location,
        u.name as guest_name, u.phone as guest_phone, u.email as guest_email
      FROM bookings b
      JOIN listings l ON b.listing_id = l.id
      JOIN users u ON b.guest_id = u.id
      WHERE l.host_id = ? ORDER BY b.created_at DESC
    `, [req.user.id]);
    res.json(bookings);
  } catch (err) { next(err); }
}

async function updateBookingStatus(req, res, next) {
  try {
    const [bookingRows] = await pool.execute(`
      SELECT b.*, l.host_id FROM bookings b JOIN listings l ON b.listing_id = l.id WHERE b.id = ?
    `, [req.params.id]);
    const booking = bookingRows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const { status, payment_status } = req.body;
    const isHost = booking.host_id === req.user.id;
    const isGuest = booking.guest_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isHost && !isGuest && !isAdmin) return res.status(403).json({ error: 'Unauthorized' });
    if (isGuest && status && status !== 'cancelled') {
      return res.status(403).json({ error: 'Guests can only cancel bookings' });
    }

    await pool.execute(
      'UPDATE bookings SET status = COALESCE(?, status), payment_status = COALESCE(?, payment_status) WHERE id = ?',
      [status || null, payment_status || null, req.params.id]
    );

    const [updated] = await pool.execute('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) { next(err); }
}

async function getBookingById(req, res, next) {
  try {
    const [rows] = await pool.execute(`
      SELECT b.*, l.title as listing_title, l.location, l.price_per_night, l.host_id,
        u.name as guest_name, u.email as guest_email, u.phone as guest_phone,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as listing_image
      FROM bookings b JOIN listings l ON b.listing_id = l.id JOIN users u ON b.guest_id = u.id
      WHERE b.id = ?
    `, [req.params.id]);
    const booking = rows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.guest_id !== req.user.id && booking.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    res.json(booking);
  } catch (err) { next(err); }
}

async function checkAvailabilityRoute(req, res, next) {
  try {
    const { listing_id, check_in, check_out } = req.query;
    const conflict = await checkAvailability(listing_id, check_in, check_out);
    res.json({ available: !conflict });
  } catch (err) { next(err); }
}

module.exports = { createBooking, getUserBookings, getHostBookings, updateBookingStatus, getBookingById, checkAvailabilityRoute };
