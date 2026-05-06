const { getDatabase } = require('../config/db');

function enrichListing(listing, db) {
  if (!listing) return null;
  listing.amenities = JSON.parse(listing.amenities || '[]');
  listing.images = db.prepare('SELECT * FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC').all(listing.id);
  const avgRow = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE listing_id = ?').get(listing.id);
  listing.avg_rating = Math.round((avgRow.avg || 0) * 10) / 10;
  listing.review_count = avgRow.count;
  const host = db.prepare('SELECT id, name, avatar, bio, phone FROM users WHERE id = ?').get(listing.host_id);
  listing.host = host;
  return listing;
}

function getAllListings(req, res, next) {
  try {
    const { type, location, district, min_price, max_price, guests, featured, search, verified = 1 } = req.query;
    const db = getDatabase();
    let query = 'SELECT * FROM listings WHERE is_active = 1';
    const params = [];

    if (verified !== 'all') { query += ' AND is_verified = 1'; }
    if (type) { query += ' AND type = ?'; params.push(type); }
    if (location) { query += ' AND (location LIKE ? OR district LIKE ?)'; params.push(`%${location}%`, `%${location}%`); }
    if (district) { query += ' AND district = ?'; params.push(district); }
    if (min_price) { query += ' AND price_per_night >= ?'; params.push(Number(min_price)); }
    if (max_price) { query += ' AND price_per_night <= ?'; params.push(Number(max_price)); }
    if (guests) { query += ' AND max_guests >= ?'; params.push(Number(guests)); }
    if (featured === '1') { query += ' AND featured = 1'; }
    if (search) { query += ' AND (title LIKE ? OR description LIKE ? OR location LIKE ?)'; const s = `%${search}%`; params.push(s, s, s); }

    query += ' ORDER BY featured DESC, created_at DESC';

    const listings = db.prepare(query).all(...params);
    const enriched = listings.map(l => enrichListing(l, db));
    res.json(enriched);
  } catch (err) { next(err); }
}

function getListing(req, res, next) {
  try {
    const db = getDatabase();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND is_active = 1').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    const enriched = enrichListing(listing, db);
    enriched.reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id
      WHERE r.listing_id = ? ORDER BY r.created_at DESC
    `).all(listing.id);
    res.json(enriched);
  } catch (err) { next(err); }
}

function createListing(req, res, next) {
  try {
    const db = getDatabase();
    const { title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules } = req.body;
    if (!title || !description || !type || !location || !district || !price_per_night) {
      return res.status(400).json({ error: 'Required fields missing' });
    }
    const result = db.prepare(`
      INSERT INTO listings (host_id, title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, title, description, type, location, district, address || null, price_per_night, max_guests || 2, bedrooms || 1, bathrooms || 1, JSON.stringify(amenities || []), house_rules || null);

    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(enrichListing(listing, db));
  } catch (err) { next(err); }
}

function updateListing(req, res, next) {
  try {
    const db = getDatabase();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const { title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules, is_active } = req.body;
    db.prepare(`
      UPDATE listings SET title=COALESCE(?,title), description=COALESCE(?,description), type=COALESCE(?,type),
      location=COALESCE(?,location), district=COALESCE(?,district), address=COALESCE(?,address),
      price_per_night=COALESCE(?,price_per_night), max_guests=COALESCE(?,max_guests),
      bedrooms=COALESCE(?,bedrooms), bathrooms=COALESCE(?,bathrooms),
      amenities=COALESCE(?,amenities), house_rules=COALESCE(?,house_rules),
      is_active=COALESCE(?,is_active) WHERE id=?
    `).run(title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms,
      amenities ? JSON.stringify(amenities) : null, house_rules, is_active, req.params.id);

    res.json(enrichListing(db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id), db));
  } catch (err) { next(err); }
}

function deleteListing(req, res, next) {
  try {
    const db = getDatabase();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    db.prepare('UPDATE listings SET is_active = 0 WHERE id = ?').run(req.params.id);
    res.json({ message: 'Listing removed' });
  } catch (err) { next(err); }
}

function getMyListings(req, res, next) {
  try {
    const db = getDatabase();
    const listings = db.prepare('SELECT * FROM listings WHERE host_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json(listings.map(l => enrichListing(l, db)));
  } catch (err) { next(err); }
}

function addListingImage(req, res, next) {
  try {
    const db = getDatabase();
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
    if (!listing || listing.host_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
    const { image_url, is_primary } = req.body;
    if (is_primary) db.prepare('UPDATE listing_images SET is_primary = 0 WHERE listing_id = ?').run(req.params.id);
    const result = db.prepare('INSERT INTO listing_images (listing_id, image_url, is_primary) VALUES (?, ?, ?)').run(req.params.id, image_url, is_primary ? 1 : 0);
    res.status(201).json(db.prepare('SELECT * FROM listing_images WHERE id = ?').get(result.lastInsertRowid));
  } catch (err) { next(err); }
}

module.exports = { getAllListings, getListing, createListing, updateListing, deleteListing, getMyListings, addListingImage };
