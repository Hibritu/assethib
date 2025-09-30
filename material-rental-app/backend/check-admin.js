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

async function checkAndUpdateAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'diresshibritu1@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  
  const client = await pool.connect();
  
  try {
    // Check if admin exists
    const result = await client.query(
      'SELECT * FROM users WHERE email = $1',
      [adminEmail]
    );

    if (result.rows.length === 0) {
      console.log('❌ Admin user not found. Creating one...');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      
      const insertResult = await client.query(
        `INSERT INTO users (
          email, password, first_name, last_name, phone, role, is_verified
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id, email, is_verified`,
        [
          adminEmail,
          hashedPassword,
          'Admin',
          'User',
          '+1234567890',
          'admin',
          true
        ]
      );
      
      console.log('✅ Admin user created successfully:', insertResult.rows[0]);
    } else {
      const admin = result.rows[0];
      console.log('ℹ️  Found admin user:', {
        id: admin.id,
        email: admin.email,
        is_verified: admin.is_verified,
        role: admin.role
      });
      
      // Verify the password
      const isPasswordValid = await bcrypt.compare(adminPassword, admin.password);
      console.log('🔑 Password check:', isPasswordValid ? '✅ Valid' : '❌ Invalid');
      
      if (!isPasswordValid) {
        console.log('🔄 Updating admin password...');
        const newHashedPassword = await bcrypt.hash(adminPassword, 10);
        await client.query(
          'UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2',
          [newHashedPassword, admin.id]
        );
        console.log('✅ Admin password updated');
      }
      
      // Ensure admin is verified and has admin role
      if (!admin.is_verified || admin.role !== 'admin') {
        console.log('🔄 Updating admin role and verification status...');
        await client.query(
          `UPDATE users 
           SET role = 'admin', 
               is_verified = true,
               updated_at = NOW()
           WHERE id = $1`,
          [admin.id]
        );
        console.log('✅ Admin role and verification status updated');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the check and update
checkAndUpdateAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('❌ Script failed:', err);
    process.exit(1);
  });
