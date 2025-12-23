const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Signup endpoint
router.post('/auth/signup', authController.signup);

// Login endpoint
router.post('/auth/login', authController.login);

// Logout endpoint
router.post('/auth/logout', authController.logout);

module.exports = router;

