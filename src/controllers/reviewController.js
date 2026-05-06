const { getDatabase } = require('../config/db');

function getListingReviews(req, res, next) {
  try {
    const db = getDatabase();
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id
      WHERE r.listing_id = ? ORDER BY r.created_at DESC
    `).all(req.params.id);
    res.json(reviews);
  } catch (err) { next(err); }
}

function addReview(req, res, next) {
  try {
    const db = getDatabase();
    const { listing_id, rating, comment, booking_id } = req.body;
    if (!listing_id || !rating) return res.status(400).json({ error: 'listing_id and rating are required' });
    if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });

    const existing = db.prepare('SELECT id FROM reviews WHERE listing_id = ? AND user_id = ?').get(listing_id, req.user.id);
    if (existing) return res.status(409).json({ error: 'You have already reviewed this listing' });

    const result = db.prepare(
      'INSERT INTO reviews (listing_id, user_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)'
    ).run(listing_id, req.user.id, booking_id || null, rating, comment || null);

    const review = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.id = ?
    `).get(result.lastInsertRowid);
    res.status(201).json(review);
  } catch (err) { next(err); }
}

function deleteReview(req, res, next) {
  try {
    const db = getDatabase();
    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) { next(err); }
}

module.exports = { getListingReviews, addReview, deleteReview };
