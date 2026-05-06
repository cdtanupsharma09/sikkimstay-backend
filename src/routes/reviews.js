const router = require('express').Router();
const { getListingReviews, addReview, deleteReview } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

router.get('/listing/:id', getListingReviews);
router.post('/', authenticate, addReview);
router.delete('/:id', authenticate, deleteReview);

module.exports = router;
