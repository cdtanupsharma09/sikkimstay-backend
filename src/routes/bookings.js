const router = require('express').Router();
const { createBooking, getUserBookings, getHostBookings, updateBookingStatus, getBookingById, checkAvailabilityRoute } = require('../controllers/bookingController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/availability', checkAvailabilityRoute);
router.post('/', authenticate, requireRole('tourist', 'admin'), createBooking);
router.get('/my', authenticate, getUserBookings);
router.get('/host', authenticate, requireRole('host', 'admin'), getHostBookings);
router.get('/:id', authenticate, getBookingById);
router.patch('/:id/status', authenticate, updateBookingStatus);

module.exports = router;
