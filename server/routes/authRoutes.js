const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

// Public route: POST /api/auth/login (FR-01)
router.post('/login', login);

// Protected route: GET /api/auth/me (Any logged-in user)
router.get('/me', verifyToken, getMe);

// Protected RBAC test route: GET /api/auth/admin-check (Admin only - NFR-03)
router.get('/admin-check', verifyToken, verifyAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: `Welcome School Admin ${req.user.fullName}. RBAC check passed.`
  });
});

module.exports = router;