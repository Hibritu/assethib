const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const router = express.Router();

// Input validation
const validateRegister = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('username').not().isEmpty().trim().escape()
];

const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').not().isEmpty()
];

const validateEmail = [
  body('email').isEmail().normalizeEmail(),
  body('otp').isLength({ min: 6, max: 6 })
];

const validateResendOtp = [
  body('email').isEmail().normalizeEmail()
];

// Authentication routes
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/verify-email', validateEmail, authController.verifyOtp);
router.post('/resend-otp', validateResendOtp, authController.resendOtp);

module.exports = router;