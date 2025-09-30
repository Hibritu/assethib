const { Pool } = require('pg');
require('dotenv').config();

console.log('Testing database connection...');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Found' : 'Not found');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function testConnection() {
  let client;
  try {
    console.log('Attempting to connect to database...');
    client = await pool.connect();
    console.log('Successfully connected to the database!');
    
    // Test query
    const res = await client.query('SELECT version()');
    console.log('Database version:', res.rows[0].version);
    
    // List all tables
    const tables = await client.query(
      `SELECT table_name 
       FROM information_schema.tables 
       WHERE table_schema = 'public'`
    );
    
    console.log('\nTables in the database:');
    console.table(tables.rows);
    
    // Check if Users table exists
    const usersTable = tables.rows.find(t => t.table_name === 'Users');
    if (usersTable) {
      console.log('\nUsers table exists. Listing users:');
      const users = await client.query('SELECT id, email, username, role, "is_verified" FROM "Users"');
      console.table(users.rows);
    } else {
      console.log('\nUsers table does not exist.');
    }
    
  } catch (err) {
    console.error('Error connecting to the database:', err);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

testConnection();
