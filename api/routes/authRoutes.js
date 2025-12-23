const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Signup endpoint
router.post('/auth/signup', authController.signup);

// Login endpoint
router.post('/auth/login', authController.login);

// Logout endpoint (requires authentication)
router.post('/auth/logout', authenticateToken, authController.logout);

module.exports = router;

