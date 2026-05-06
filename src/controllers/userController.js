const bcrypt = require('bcryptjs');
const { getDatabase } = require('../config/db');

function getProfile(req, res, next) {
  try {
    const db = getDatabase();
    const user = db.prepare('SELECT id, name, email, role, phone, avatar, bio, created_at FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
  } catch (err) { next(err); }
}

function updateProfile(req, res, next) {
  try {
    const db = getDatabase();
    const { name, phone, bio, avatar } = req.body;
    db.prepare('UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), bio=COALESCE(?,bio), avatar=COALESCE(?,avatar) WHERE id=?')
      .run(name || null, phone || null, bio || null, avatar || null, req.user.id);
    const user = db.prepare('SELECT id, name, email, role, phone, avatar, bio FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) return res.status(400).json({ error: 'Both passwords required' });
    const db = getDatabase();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const valid = await bcrypt.compare(current_password, user.password);
    if (!valid) return res.status(401).json({ error: 'Current password incorrect' });
    const hashed = await bcrypt.hash(new_password, 10);
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashed, req.user.id);
    res.json({ message: 'Password changed successfully' });
  } catch (err) { next(err); }
}

function getWishlist(req, res, next) {
  try {
    const db = getDatabase();
    const items = db.prepare(`
      SELECT l.*, w.created_at as wishlisted_at,
        (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image
      FROM wishlist w JOIN listings l ON w.listing_id = l.id
      WHERE w.user_id = ? ORDER BY w.created_at DESC
    `).all(req.user.id);
    res.json(items);
  } catch (err) { next(err); }
}

function toggleWishlist(req, res, next) {
  try {
    const db = getDatabase();
    const { listing_id } = req.body;
    const existing = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND listing_id = ?').get(req.user.id, listing_id);
    if (existing) {
      db.prepare('DELETE FROM wishlist WHERE user_id = ? AND listing_id = ?').run(req.user.id, listing_id);
      return res.json({ wishlisted: false });
    }
    db.prepare('INSERT INTO wishlist (user_id, listing_id) VALUES (?, ?)').run(req.user.id, listing_id);
    res.json({ wishlisted: true });
  } catch (err) { next(err); }
}

function getPublicHostProfile(req, res, next) {
  try {
    const db = getDatabase();
    const host = db.prepare('SELECT id, name, avatar, bio, created_at FROM users WHERE id = ? AND role = ?').get(req.params.id, 'host');
    if (!host) return res.status(404).json({ error: 'Host not found' });
    const listings = db.prepare('SELECT id, title, type, location, price_per_night FROM listings WHERE host_id = ? AND is_active = 1 AND is_verified = 1').all(req.params.id);
    res.json({ ...host, listings });
  } catch (err) { next(err); }
}

function getUserItineraries(req, res, next) {
  try {
    const db = getDatabase();
    const itineraries = db.prepare('SELECT * FROM itineraries WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json(itineraries.map(i => ({ ...i, interests: JSON.parse(i.interests || '[]'), itinerary_data: JSON.parse(i.itinerary_data || '[]') })));
  } catch (err) { next(err); }
}

module.exports = { getProfile, updateProfile, changePassword, getWishlist, toggleWishlist, getPublicHostProfile, getUserItineraries };
