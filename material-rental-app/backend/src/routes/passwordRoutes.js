const express = require('express');
const { body } = require('express-validator');
const passwordController = require('../controllers/passwordController');

const router = express.Router();

// Input validation
const validateForgotPassword = [
  body('email').isEmail().normalizeEmail()
];

const validateResetPassword = [
  body('token').not().isEmpty(),
  body('password').isLength({ min: 6 })
];

// Routes
router.post('/forgot-password', validateForgotPassword, passwordController.forgotPassword);
router.post('/reset-password', validateResetPassword, passwordController.resetPassword);

module.exports = router;
