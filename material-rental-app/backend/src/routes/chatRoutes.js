const express = require('express');
const router = express.Router({ mergeParams: true });
const { authMiddleware } = require('../middlewares/auth');
const { listMessages, sendMessage } = require('../controllers/chatController');

// All routes require authentication
router.use(authMiddleware);

// GET /api/rentals/:id/messages - Get all messages for a rental
router.get('/messages', listMessages);

// POST /api/rentals/:id/messages - Send a new message
router.post('/messages', sendMessage);

module.exports = router;
