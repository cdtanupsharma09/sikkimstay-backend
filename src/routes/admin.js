const router = require('express').Router();
const { getDashboardStats, getAllUsers, updateUser, getAllListings, verifyListing, getAllBookings, getRevenueStats } = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate, requireRole('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUser);
router.get('/listings', getAllListings);
router.patch('/listings/:id/verify', verifyListing);
router.get('/bookings', getAllBookings);
router.get('/revenue', getRevenueStats);

module.exports = router;
