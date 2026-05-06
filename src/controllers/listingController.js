const { pool } = require('../config/db');

async function enrichListing(listing) {
  if (!listing) return null;
  listing.amenities = JSON.parse(listing.amenities || '[]');

  const [images] = await pool.execute(
    'SELECT * FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC',
    [listing.id]
  );
  listing.images = images;

  const [avgRows] = await pool.execute(
    'SELECT AVG(rating) as avg, COUNT(*) as count FROM reviews WHERE listing_id = ?',
    [listing.id]
  );
  listing.avg_rating = Math.round((avgRows[0].avg || 0) * 10) / 10;
  listing.review_count = avgRows[0].count;

  const [hostRows] = await pool.execute(
    'SELECT id, name, avatar, bio, phone FROM users WHERE id = ?',
    [listing.host_id]
  );
  listing.host = hostRows[0];

  return listing;
}

async function getAllListings(req, res, next) {
  try {
    const { type, location, district, min_price, max_price, guests, featured, search, verified = 1 } = req.query;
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
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR location LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    query += ' ORDER BY featured DESC, created_at DESC';

    const [listings] = await pool.execute(query, params);
    const enriched = await Promise.all(listings.map(l => enrichListing(l)));
    res.json(enriched);
  } catch (err) { next(err); }
}

async function getListing(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM listings WHERE id = ? AND is_active = 1',
      [req.params.id]
    );
    const listing = rows[0];
    if (!listing) return res.status(404).json({ error: 'Listing not found' });

    const enriched = await enrichListing(listing);
    const [reviews] = await pool.execute(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id
      WHERE r.listing_id = ? ORDER BY r.created_at DESC
    `, [listing.id]);
    enriched.reviews = reviews;
    res.json(enriched);
  } catch (err) { next(err); }
}

async function createListing(req, res, next) {
  try {
    const { title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules } = req.body;
    if (!title || !description || !type || !location || !district || !price_per_night) {
      return res.status(400).json({ error: 'Required fields missing' });
    }
    const [result] = await pool.execute(`
      INSERT INTO listings (host_id, title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [req.user.id, title, description, type, location, district, address || null,
        price_per_night, max_guests || 2, bedrooms || 1, bathrooms || 1,
        JSON.stringify(amenities || []), house_rules || null]);

    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [result.insertId]);
    res.status(201).json(await enrichListing(rows[0]));
  } catch (err) { next(err); }
}

async function updateListing(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [req.params.id]);
    const listing = rows[0];
    if (!listing) return res.status(404).json({ error: 'Listing not found' });
    if (listing.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    const { title, description, type, location, district, address, price_per_night, max_guests, bedrooms, bathrooms, amenities, house_rules, is_active } = req.body;
    await pool.execute(`
      UPDATE listings SET
        title=COALESCE(?,title), description=COALESCE(?,description), type=COALESCE(?,type),
        location=COALESCE(?,location), district=COALESCE(?,district), address=COALESCE(?,address),
        price_per_night=COALESCE(?,price_per_night), max_guests=COALESCE(?,max_guests),
        bedrooms=COALESCE(?,bedrooms), bathrooms=COALESCE(?,bathrooms),
        amenities=COALESCE(?,amenities), house_rules=COALESCE(?,house_rules),
        is_active=COALESCE(?,is_active)
      WHERE id=?
    `, [title, description, type, location, district, address, price_per_night, max_guests,
        bedrooms, bathrooms, amenities ? JSON.stringify(amenities) : null,
        house_rules, is_active !== undefined ? is_active : null, req.params.id]);

    const [updated] = await pool.execute('SELECT * FROM listings WHERE id = ?', [req.params.id]);
    res.json(await enrichListing(updated[0]));
  } catch (err) { next(err); }
}

async function deleteListing(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [req.params.id]);
    const listing = rows[0];
    if (!listing) return res.status(404).json({ error: 'Not found' });
    if (listing.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await pool.execute('UPDATE listings SET is_active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Listing removed' });
  } catch (err) { next(err); }
}

async function getMyListings(req, res, next) {
  try {
    const [listings] = await pool.execute(
      'SELECT * FROM listings WHERE host_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const enriched = await Promise.all(listings.map(l => enrichListing(l)));
    res.json(enriched);
  } catch (err) { next(err); }
}

async function addListingImage(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM listings WHERE id = ?', [req.params.id]);
    const listing = rows[0];
    if (!listing || listing.host_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });
    const { image_url, is_primary } = req.body;
    if (is_primary) await pool.execute('UPDATE listing_images SET is_primary = 0 WHERE listing_id = ?', [req.params.id]);
    const [result] = await pool.execute(
      'INSERT INTO listing_images (listing_id, image_url, is_primary) VALUES (?, ?, ?)',
      [req.params.id, image_url, is_primary ? 1 : 0]
    );
    const [imgRows] = await pool.execute('SELECT * FROM listing_images WHERE id = ?', [result.insertId]);
    res.status(201).json(imgRows[0]);
  } catch (err) { next(err); }
}

module.exports = { getAllListings, getListing, createListing, updateListing, deleteListing, getMyListings, addListingImage };
