const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const { User } = require('../models');
const { sendPasswordResetEmail } = require('../services/emailService');

// Forgot password - Send reset link
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    
    if (user) {
      const resetToken = uuidv4();
      const resetExpires = new Date(Date.now() + 3600000); // 1 hour
      
      await user.update({
        reset_token: resetToken,
        reset_token_expires_at: resetExpires
      });
      
      await sendPasswordResetEmail(user.email, resetToken, user.username);
    }
    
    // Always return success to prevent email enumeration
    res.json({ 
      message: 'If an account exists with this email, a password reset link has been sent' 
    });
    
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process password reset request' });
  }
};

// Reset password with token
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    
    const user = await User.findOne({
      where: {
        reset_token: token,
        reset_token_expires_at: { [Op.gt]: new Date() }
      }
    });
    
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 12);
    
    await user.update({
      password: hashedPassword,
      reset_token: null,
      reset_token_expires_at: null
    });
    
    res.json({ message: 'Password reset successful' });
    
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
};
