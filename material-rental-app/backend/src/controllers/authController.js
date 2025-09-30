const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const { User } = require('../models');
const { sendOtpEmail, sendPasswordResetEmail } = require('../services/emailService');
const { pool } = require('../config/db');

// Config
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';
const OTP_EXPIRES_MINUTES = 30;

// Helper function to generate OTP
const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

// Generate JWT token
const signToken = (user) => jwt.sign(
  { id: user.id, role: user.role, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: JWT_EXPIRES_IN }
);

// Register new user
exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone } = req.body;
    
    // Input validation
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Missing required fields: email, password, firstName, and lastName are required' });
    }
    
    // Check if user exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    
    // Generate OTP
    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
    
    // Create user
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password,
      firstName,
      lastName,
      phone: phone || null,
      role: 'job_seeker',
      is_verified: false,
      email_otp: otp,
      email_otp_expires_at: otpExpires
    });
    
    // Send OTP email
    try {
      await sendOtpEmail(user.email, otp, user.firstName + ' ' + user.lastName);
      
      res.status(201).json({
        message: 'Registration successful. Please verify your email.',
        userId: user.id,
        email: user.email,
        needsVerification: true
      });
    } catch (emailError) {
      // Delete the user if email sending fails
      await User.delete(user.id);
      throw emailError;
    }
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      error: 'Registration failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Login user
// In authController.js - Update the login function
// In authController.js - login function
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 1. Find user by email
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    console.log('Found user:', {
      id: user.id,
      email: user.email,
      is_verified: user.is_verified,
      role: user.role
    });

    // 2. Check if user is verified
    if (!user.is_verified) {
      console.log('User not verified:', user.email);
      return res.status(403).json({ 
        error: 'Please verify your email first',
        needsVerification: true
      });
    }

    // 3. Check password
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
    
    if (!isMatch) {
      console.log('Invalid password for user:', user.email);
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 4. Generate token
    const token = signToken(user);
    console.log('Generated token for user:', user.email);

    // 5. Update last login (if column exists)
    try {
      await User.update(user.id, {
        last_login: new Date()
      });
    } catch (error) {
      console.log('Note: last_login column not found, skipping update');
    }

    // 6. Return success response
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        isVerified: user.is_verified
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Login failed',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// In authController.js - Update the verifyOtp function
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }
    
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (user.is_verified) {
      return res.status(400).json({ error: 'Email already verified' });
    }
    
    if (user.email_otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }
    
    if (new Date() > new Date(user.email_otp_expires_at)) {
      return res.status(400).json({ error: 'OTP has expired' });
    }
    
    // Update user - using the correct column name
    await User.update(user.id, {
      is_verified: true,
      email_otp: null,
      email_otp_expires_at: null
      // Remove verified_at if you're not using it
    });
    
    // Generate token
    const token = signToken(user);
    
    // Return user info and token
    res.json({
      message: 'Email verified successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        isVerified: true
      }
    });
    
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ 
      error: 'Failed to verify OTP',
      details: error.message 
    });
  }
};

// Resend OTP
exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Find user
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }
    
    // Generate new OTP
    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);
    
    // Update user with new OTP
    await User.update(user.id, {
      email_otp: otp,
      email_otp_expires_at: otpExpires
    });
    
    // Send new OTP email
    await sendOtpEmail(user.email, otp, user.firstName + ' ' + user.lastName);
    
    res.json({ 
      message: 'New OTP has been sent to your email',
      email: user.email
    });
    
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({ 
      error: 'Failed to resend OTP',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Password reset request
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const user = await User.findByEmail(email.toLowerCase().trim());
    
    if (!user) {
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent' 
      });
    }
    
    // Generate reset token
    const resetToken = uuidv4();
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour
    
    await User.update(user.id, {
      resetToken,
      resetTokenExpires
    });
    
    // Send reset email
    await sendPasswordResetEmail(user.email, resetToken, user.firstName + ' ' + user.lastName);
    
    res.json({ 
      message: 'Password reset link sent to your email' 
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      error: 'Failed to process password reset request',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({ 
        error: 'Token and new password are required' 
      });
    }
    
    // Find user by reset token
    const client = await pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE "resetToken" = $1 AND "resetTokenExpires" > $2',
        [token, new Date()]
      );
      
      const user = result.rows[0];
      
      if (!user) {
        return res.status(400).json({ 
          error: 'Invalid or expired token',
          code: 'INVALID_TOKEN'
        });
      }
      
      // Update password and clear reset token
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      
      await client.query(
        'UPDATE users SET password = $1, "resetToken" = NULL, "resetTokenExpires" = NULL WHERE id = $2',
        [hashedPassword, user.id]
      );
      
      res.json({ message: 'Password reset successful' });
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ 
      error: 'Failed to reset password',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};