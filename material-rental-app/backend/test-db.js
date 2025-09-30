require('dotenv').config();
const { Pool } = require('pg');

async function testConnection() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
    connectionTimeoutMillis: 5000,
  });

  const client = await pool.connect();
  
  try {
    console.log('🔍 Testing database connection...');
    const result = await client.query('SELECT NOW()');
    console.log('✅ Connection successful! Current timestamp:', result.rows[0].now);
    
    // Test if users table exists
    try {
      const tables = await client.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
      );
      console.log('\n📋 Available tables:');
      console.table(tables.rows);
    } catch (err) {
      console.log('\n⚠️ Could not list tables (normal if no tables exist yet)');
    }
    
  } catch (err) {
    console.error('❌ Connection failed:', err);
    console.log('\nTroubleshooting tips:');
    console.log('1. Check if your Neon database is running');
    console.log('2. Verify your DATABASE_URL in .env is correct');
    console.log('3. Check if your IP is whitelisted in Neon dashboard');
    console.log('4. Try connecting with psql: psql "your_connection_string"');
  } finally {
    client.release();
    await pool.end();
  }
}

testConnection().catch(console.error);
