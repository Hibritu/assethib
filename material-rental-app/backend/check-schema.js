require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 10000
});

async function checkSchema() {
  const client = await pool.connect();
  
  try {
    // Get table columns
    const columns = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users';
    `);
    
    console.log('📋 Users table columns:');
    console.table(columns.rows);
    
    // Check if admin exists
    const adminEmail = process.env.ADMIN_EMAIL || 'diresshibritu1@gmail.com';
    const admin = await client.query('SELECT * FROM users WHERE email = $1', [adminEmail]);
    
    if (admin.rows.length > 0) {
      console.log('\n👤 Admin user details:');
      console.log(JSON.stringify(admin.rows[0], null, 2));
    } else {
      console.log('\n❌ No admin user found with email:', adminEmail);
    }
    
  } catch (error) {
    console.error('Error checking schema:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

checkSchema()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Script failed:', err);
    process.exit(1);
  });
