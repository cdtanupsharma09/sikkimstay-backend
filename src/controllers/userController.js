const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function getProfile(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, phone, avatar, bio, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function updateProfile(req, res, next) {
  try {
    const { name, phone, bio, avatar } = req.body;
    await pool.execute(
      'UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), bio=COALESCE(?,bio), avatar=COALESCE(?,avatar) WHERE id=?',
      [name || null, phone || null, bio || null, avatar || null, req.user.id]
    );
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, phone, avatar, bio FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json(rows[0]);
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) return res.status(400).json({ error: 'Both passwords required' });
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);
    const user = rows[0];
    const valid = await bcrypt.compare(current_password, user.password);
    if (!valid) return res.status(401).json({ error: 'Current password incorrect' });
    const hashed = await bcrypt.hash(new_password, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (err) { next(err); }
}

async function getWishlist(req, res, next) {
  try {
    const [items] = await pool.execute(`
      SELECT l.*, w.created_at as wishlisted_at,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image
      FROM wishlist w JOIN listings l ON w.listing_id = l.id
      WHERE w.user_id = ? ORDER BY w.created_at DESC
    `, [req.user.id]);
    res.json(items);
  } catch (err) { next(err); }
}

async function toggleWishlist(req, res, next) {
  try {
    const { listing_id } = req.body;
    const [existing] = await pool.execute(
      'SELECT id FROM wishlist WHERE user_id = ? AND listing_id = ?',
      [req.user.id, listing_id]
    );
    if (existing.length > 0) {
      await pool.execute('DELETE FROM wishlist WHERE user_id = ? AND listing_id = ?', [req.user.id, listing_id]);
      return res.json({ wishlisted: false });
    }
    await pool.execute('INSERT INTO wishlist (user_id, listing_id) VALUES (?, ?)', [req.user.id, listing_id]);
    res.json({ wishlisted: true });
  } catch (err) { next(err); }
}

async function getPublicHostProfile(req, res, next) {
  try {
    const [hostRows] = await pool.execute(
      'SELECT id, name, avatar, bio, created_at FROM users WHERE id = ? AND role = ?',
      [req.params.id, 'host']
    );
    const host = hostRows[0];
    if (!host) return res.status(404).json({ error: 'Host not found' });
    const [listings] = await pool.execute(
      'SELECT id, title, type, location, price_per_night FROM listings WHERE host_id = ? AND is_active = 1 AND is_verified = 1',
      [req.params.id]
    );
    res.json({ ...host, listings });
  } catch (err) { next(err); }
}

async function getUserItineraries(req, res, next) {
  try {
    const [itineraries] = await pool.execute(
      'SELECT * FROM itineraries WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(itineraries.map(i => ({
      ...i,
      interests: JSON.parse(i.interests || '[]'),
      itinerary_data: JSON.parse(i.itinerary_data || '[]'),
    })));
  } catch (err) { next(err); }
}

module.exports = { getProfile, updateProfile, changePassword, getWishlist, toggleWishlist, getPublicHostProfile, getUserItineraries };
