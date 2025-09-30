require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 5000 // 5 seconds timeout
});

async function testConnection() {
  console.log('Attempting to connect to the database...');
  console.log('Using connection string:', process.env.DATABASE_URL ? 'Found' : 'Not found');
  
  const client = await pool.connect().catch(err => {
    console.error('Connection error:', err);
    process.exit(1);
  });

  try {
    const result = await client.query('SELECT NOW()');
    console.log('Successfully connected to the database');
    console.log('Current database time:', result.rows[0].now);
  } catch (err) {
    console.error('Query error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

testConnection();
