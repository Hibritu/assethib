const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');

// Load environment variables
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Validate required environment variables
if (!process.env.DATABASE_URL) {
  console.error('❌ Error: DATABASE_URL is not defined in the .env file');
  process.exit(1);
}

// Database connection configuration
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 2000,
  max: 5,
});

async function seedAdmin() {
  const client = await pool.connect().catch(err => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });
  
  try {
    console.log('Starting admin seed...');
    
    await client.query('BEGIN');
    
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    const adminFirstName = process.env.ADMIN_FIRST_NAME || 'Admin';
    const adminLastName = process.env.ADMIN_LAST_NAME || 'User';
    const adminPhone = process.env.ADMIN_PHONE || '1234567890';
    
    console.log(`Processing admin user: ${adminEmail}`);

    // Check if admin already exists
    console.log('Checking for existing admin...');
    const existing = await client.query(
      'SELECT id, email, role, is_verified, first_name, last_name FROM users WHERE email = $1', 
      [adminEmail]
    );
    
    if (existing.rows.length > 0) {
      console.log(`Admin already exists with email ${adminEmail}`);
      
      // Update existing admin
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const updateResult = await client.query(
        `UPDATE users 
         SET 
           role = 'admin', 
           is_verified = true,
           first_name = $1,
           last_name = $2,
           phone = $3,
           password = $4,
           email_otp = NULL,
           email_otp_expires_at = NULL,
           updated_at = NOW()
         WHERE email = $5
         RETURNING id, email, first_name, last_name, role, is_verified`,
        [adminFirstName, adminLastName, adminPhone, hashedPassword, adminEmail]
      );
      
      console.log('Admin user updated:', updateResult.rows[0]);
      await client.query('COMMIT');
      return;
    }

    // Create new admin
    console.log('Creating new admin user...');
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const result = await client.query(
      `INSERT INTO users (
        id, email, password, first_name, last_name, phone, role, 
        is_verified, email_otp, email_otp_expires_at, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'admin', true, NULL, NULL, NOW(), NOW())
      RETURNING id, email, first_name, last_name, role, is_verified`,
      [uuidv4(), adminEmail, hashedPassword, adminFirstName, adminLastName, adminPhone]
    );

    console.log('Admin user created:', result.rows[0]);
    await client.query('COMMIT');
    
  } catch (error) {
    console.error('Error in seedAdmin:', error);
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Execute the seeder
seedAdmin()
  .then(() => {
    console.log('✅ Admin seeding completed successfully');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Admin seeding failed:', err);
    process.exit(1);
  });