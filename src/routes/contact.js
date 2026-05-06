const router = require('express').Router();
const { submitContact, getContacts, updateContactStatus } = require('../controllers/contactController');
const { authenticate, requireRole } = require('../middleware/auth');

router.post('/', submitContact);
router.get('/', authenticate, requireRole('admin'), getContacts);
router.patch('/:id/status', authenticate, requireRole('admin'), updateContactStatus);

module.exports = router;
