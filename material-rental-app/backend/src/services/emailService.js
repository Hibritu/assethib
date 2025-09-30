const nodemailer = require('nodemailer');
require('dotenv').config();

// Validate required environment variables
const requiredEnvVars = ['EMAIL_USER', 'GMAIL_APP_PASSWORD', 'APP_NAME', 'FRONTEND_URL'];
const missingVars = requiredEnvVars.filter(env => !process.env[env]);

if (missingVars.length > 0) {
  console.error('Missing required environment variables:', missingVars.join(', '));
  process.exit(1);
}

// Create a reusable transporter object
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
  // Add connection timeout
  pool: true,
  maxConnections: 1,
  maxMessages: 5
});

// Verify connection configuration
transporter.verify((error) => {
  if (error) {
    console.error('Error with email server connection:', error);
  } else {
    console.log('Email server is ready to take our messages');
  }
});

/**
 * Send OTP email for email verification
 * @param {string} email - Recipient email
 * @param {string} otp - 6-digit OTP
 * @param {string} [name='User'] - User's name
 * @returns {Promise<{success: boolean, error?: string}>}
 */
const sendOtpEmail = async (email, otp, name = 'User') => {
  try {
    if (!email || !otp) {
      throw new Error('Email and OTP are required');
    }

    const mailOptions = {
      from: `"${process.env.APP_NAME}" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify Your Email Address',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
          <h2 style="color: #2c3e50;">Email Verification</h2>
          <p>Hello ${name},</p>
          <p>Thank you for registering. Please use the following OTP to verify your email address:</p>
          <div style="background: #f8f9fa; padding: 20px; text-align: center; margin: 25px 0; 
                      font-size: 24px; letter-spacing: 2px; border-radius: 5px; border: 1px solid #dee2e6;">
            <strong style="color: #2c3e50;">${otp}</strong>
          </div>
          <p><strong>This OTP will expire in 30 minutes.</strong></p>
          <p>If you didn't request this, please ignore this email or contact support if you have concerns.</p>
          <br>
          <p>Best regards,<br><strong>${process.env.APP_NAME} Team</strong></p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}:`, info.messageId);
    return { success: true };
  } catch (error) {
    console.error(`Error sending OTP email to ${email}:`, error);
    return { 
      success: false, 
      error: error.message || 'Failed to send OTP email' 
    };
  }
};

/**
 * Send password reset email
 * @param {string} email - Recipient email
 * @param {string} token - Reset token
 * @param {string} [name='User'] - User's name
 * @returns {Promise<{success: boolean, error?: string}>}
 */
const sendPasswordResetEmail = async (email, token, name = 'User') => {
  try {
    if (!email || !token) {
      throw new Error('Email and token are required');
    }

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;
    
    const mailOptions = {
      from: `"${process.env.APP_NAME}" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
          <h2 style="color: #2c3e50;">Password Reset</h2>
          <p>Hello ${name},</p>
          <p>We received a request to reset your password. Click the button below to set a new password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background: #4CAF50; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 4px; display: inline-block;
                      font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              Reset Password
            </a>
          </div>
          <p style="word-break: break-all; color: #6c757d; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            ${resetUrl}
          </p>
          <p><strong>This link will expire in 1 hour.</strong></p>
          <p>If you didn't request a password reset, please ignore this email or contact support if you have concerns.</p>
          <br>
          <p>Best regards,<br><strong>${process.env.APP_NAME} Team</strong></p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${email}:`, info.messageId);
    return { success: true };
  } catch (error) {
    console.error(`Error sending password reset email to ${email}:`, error);
    return { 
      success: false, 
      error: error.message || 'Failed to send password reset email' 
    };
  }
};

module.exports = {
  sendOtpEmail,
  sendPasswordResetEmail,
  // Export transporter for testing purposes
  _transporter: process.env.NODE_ENV === 'test' ? transporter : undefined
};