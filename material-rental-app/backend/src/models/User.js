const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { query, getClient } = require('../config/db');

class User {
  // Create a new user
  static async create({ email, password, firstName, lastName, phone, role = 'job_seeker' }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const emailOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    try {
      const result = await query(
        `INSERT INTO users (
          id, email, password, first_name, last_name, phone, role, 
          is_verified, email_otp, email_otp_expires_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
        RETURNING *`,
        [
          uuidv4(), // Generate UUID for the id
          email.toLowerCase().trim(),
          hashedPassword,
          firstName,
          lastName,
          phone,
          role,
          role === 'admin', // Auto-verify admin
          role === 'admin' ? null : emailOtp,
          role === 'admin' ? null : emailOtpExpiresAt
        ]
      );
      
      return result.rows[0];
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const result = await query(
        `SELECT * FROM users WHERE email = $1`,
        [email.toLowerCase().trim()]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  // Update user with transaction support
  static async update(id, updates) {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      
      const updateFields = [];
      const values = [];
      let paramIndex = 1;
      
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined) continue;
        
        if (key === 'password') {
          const hashedPassword = await bcrypt.hash(value, 10);
          updateFields.push(`password = $${paramIndex}`);
          values.push(hashedPassword);
        } else if (key === 'isVerified' && value === true) {
          // When marking as verified, also set verified_at
          updateFields.push(`is_verified = $${paramIndex}`, `verified_at = $${paramIndex + 1}`);
          values.push(true, new Date());
          paramIndex++; // Increment again for the extra parameter
        } else {
          // Convert camelCase to snake_case for database fields
          const dbField = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
          updateFields.push(`${dbField} = $${paramIndex}`);
          values.push(value);
        }
        paramIndex++;
      }
      
      if (updateFields.length === 0) {
        throw new Error('No valid fields to update');
      }
      
      values.push(id);
      
      const queryText = `
        UPDATE users 
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $${paramIndex}
        RETURNING *
      `;
      
      const result = await client.query(queryText, values);
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating user:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Verify OTP
  static async verifyOtp(email, otp) {
    try {
      const result = await query(
        `UPDATE users 
         SET is_verified = true, 
             email_otp = NULL,
             email_otp_expires_at = NULL,
             verified_at = NOW(),
             updated_at = NOW()
         WHERE email = $1 AND email_otp = $2 AND email_otp_expires_at > NOW()
         RETURNING *`,
        [email.toLowerCase().trim(), otp]
      );
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw error;
    }
  }

  // Create password reset token
  static async createPasswordResetToken(email) {
    try {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenHash = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
      
      const resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      
      await query(
        `UPDATE users 
         SET reset_token = $1, 
             reset_token_expires_at = $2,
             updated_at = NOW()
         WHERE email = $3`,
        [resetTokenHash, resetTokenExpiresAt, email.toLowerCase().trim()]
      );
      
      return resetToken;
    } catch (error) {
      console.error('Error creating password reset token:', error);
      throw error;
    }
  }

  // Reset password
  static async resetPassword(token, newPassword) {
    try {
      const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
      
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      const result = await query(
        `UPDATE users 
         SET password = $1,
             reset_token = NULL,
             reset_token_expires_at = NULL,
             updated_at = NOW()
         WHERE reset_token = $2 
           AND reset_token_expires_at > NOW()
         RETURNING *`,
        [hashedPassword, hashedToken]
      );
      
      return result.rows[0] || null;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  }
}

module.exports = User;