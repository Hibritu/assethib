require('dotenv').config({ path: '.env' });
const { pool } = require('./src/models');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const client = await pool.connect().catch(err => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });

  try {
    console.log('Connected to database');
    
    const adminEmail = 'diresshibritu1@gmail.com';
    const adminUsername = 'admin';  // Using username instead of name
    const adminPassword = 'Admin@12345';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    console.log('Checking for existing admin user...');
    
    // First, let's check the structure of the users table
    const tableInfo = await client.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users'"
    );
    
    console.log('Users table columns:', tableInfo.rows.map(col => col.column_name).join(', '));
    
    // Check if user exists
    const userCheck = await client.query(
      'SELECT * FROM users WHERE email = $1',
      [adminEmail]
    );
    
    if (userCheck.rows.length > 0) {
      // Update existing user
      await client.query(
        `UPDATE users 
         SET username = $1, 
             password = $2, 
             role = 'admin',
             "isVerified" = true,
             "verifiedAt" = NOW(),
             "updatedAt" = NOW()
         WHERE email = $3
         RETURNING id, email, username, role`,
        [adminUsername, hashedPassword, adminEmail]
      );
      console.log(' Admin user updated successfully');
    } else {
      // Create new admin user
      const result = await client.query(
        `INSERT INTO users 
         (email, username, password, role, "isVerified", "verifiedAt", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, 'admin', true, NOW(), NOW(), NOW())
         RETURNING id, email, username, role`,
        [adminEmail, adminUsername, hashedPassword]
      );
      console.log(' Admin user created successfully');
    }
    
    console.log('\nAdmin account details:');
    console.log('---------------------');
    console.log('Email:', adminEmail);
    console.log('Username:', adminUsername);
    console.log('Password:', adminPassword);
    console.log('--------------------');
    console.log('IMPORTANT: Change this password after first login!');
    
  } catch (error) {
    console.error(' Error creating admin user:', error.message);
  } finally {
    client.release();
    await pool.end();
    console.log('\nDatabase connection closed');
  }
}

// Run the function
createAdmin();
