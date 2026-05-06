const router = require('express').Router();
const { getAllListings, getListing, createListing, updateListing, deleteListing, getMyListings, addListingImage } = require('../controllers/listingController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', getAllListings);
router.get('/my', authenticate, requireRole('host', 'admin'), getMyListings);
router.get('/:id', getListing);
router.post('/', authenticate, requireRole('host', 'admin'), createListing);
router.put('/:id', authenticate, requireRole('host', 'admin'), updateListing);
router.delete('/:id', authenticate, requireRole('host', 'admin'), deleteListing);
router.post('/:id/images', authenticate, requireRole('host', 'admin'), addListingImage);

module.exports = router;
