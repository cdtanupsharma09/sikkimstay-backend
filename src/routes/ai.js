const router = require('express').Router();
const { chat, generateItinerary, getRecommendations } = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');

router.post('/chat', chat);
router.post('/itinerary', authenticate, generateItinerary);
router.get('/recommendations', getRecommendations);

module.exports = router;
