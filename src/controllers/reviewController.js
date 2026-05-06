const { pool } = require('../config/db');

async function getListingReviews(req, res, next) {
  try {
    const [reviews] = await pool.execute(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id
      WHERE r.listing_id = ? ORDER BY r.created_at DESC
    `, [req.params.id]);
    res.json(reviews);
  } catch (err) { next(err); }
}

async function addReview(req, res, next) {
  try {
    const { listing_id, rating, comment, booking_id } = req.body;
    if (!listing_id || !rating) return res.status(400).json({ error: 'listing_id and rating are required' });
    if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });

    const [existing] = await pool.execute(
      'SELECT id FROM reviews WHERE listing_id = ? AND user_id = ?',
      [listing_id, req.user.id]
    );
    if (existing.length > 0) return res.status(409).json({ error: 'You have already reviewed this listing' });

    const [result] = await pool.execute(
      'INSERT INTO reviews (listing_id, user_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [listing_id, req.user.id, booking_id || null, rating, comment || null]
    );

    const [rows] = await pool.execute(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.id = ?
    `, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function deleteReview(req, res, next) {
  try {
    const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ?', [req.params.id]);
    const review = rows[0];
    if (!review) return res.status(404).json({ error: 'Review not found' });
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await pool.execute('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ message: 'Review deleted' });
  } catch (err) { next(err); }
}

module.exports = { getListingReviews, addReview, deleteReview };
