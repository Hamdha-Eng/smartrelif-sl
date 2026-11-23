const express = require('express');
const router = express.Router();
const { getNotifications } = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/authMiddleware');

// Protected route: Requires valid JWT token (SRSL-102 + SRSL-32)
router.get('/', verifyToken, getNotifications);

module.exports = router;