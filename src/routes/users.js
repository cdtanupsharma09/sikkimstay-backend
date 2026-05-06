const router = require('express').Router();
const { getProfile, updateProfile, changePassword, getWishlist, toggleWishlist, getPublicHostProfile, getUserItineraries } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/password', authenticate, changePassword);
router.get('/wishlist', authenticate, getWishlist);
router.post('/wishlist', authenticate, toggleWishlist);
router.get('/itineraries', authenticate, getUserItineraries);
router.get('/host/:id', getPublicHostProfile);

module.exports = router;
