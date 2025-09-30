require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 10000
});

async function verifyAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'diresshibritu1@gmail.com';
  const client = await pool.connect();
  
  try {
    // Check if admin exists
    const result = await client.query(
      `SELECT id, email, is_verified, verification_token 
       FROM users WHERE email = $1`,
      [adminEmail]
    );

    if (result.rows.length === 0) {
      console.log('❌ Admin user not found. Creating one...');
      const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      
      const insertResult = await client.query(
        `INSERT INTO users (
          email, password, role, is_verified, verification_token
        ) VALUES ($1, $2, 'admin', true, NULL)
        RETURNING id, email, is_verified`,
        [adminEmail, hashedPassword]
      );
      
      console.log('✅ Admin user created successfully:', insertResult.rows[0]);
      return;
    }

    const admin = result.rows[0];
    console.log('ℹ️  Current admin status:', {
      id: admin.id,
      email: admin.email,
      is_verified: admin.is_verified,
      has_verification_token: !!admin.verification_token
    });

    if (!admin.is_verified || admin.verification_token) {
      console.log('🔄 Updating admin verification status...');
      await client.query(
        `UPDATE users 
         SET is_verified = true, 
             verification_token = NULL,
             verified_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [admin.id]
      );
      console.log('✅ Admin verification status updated successfully');
    } else {
      console.log('✅ Admin is already verified');
    }
    
  } catch (error) {
    console.error('❌ Error verifying admin:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the verification
verifyAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Script failed:', err);
    process.exit(1);
  });
