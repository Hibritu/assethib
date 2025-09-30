const { Pool } = require('pg');
const path = require('path');
require('dotenv').config();

// Create a connection pool with Neon-specific settings
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Neon
  },
  max: 20,
  idleTimeoutMillis: 10000, // Shorter timeout for serverless
  connectionTimeoutMillis: 10000,
  // Add keepAlive settings for better connection handling
  keepAlive: true,
  keepAliveInitialDelayMillis: 2000,
});

// Import models
const User = require('./User');

// Test database connection with retry logic
const testConnection = async (retries = 3, delay = 1000) => {
  const client = await pool.connect().catch(err => {
    console.error('Failed to get client from pool:', err);
    throw err;
  });

  try {
    await client.query('SELECT NOW()');
    console.log('✅ Database connection established successfully');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    
    if (retries > 0) {
      console.log(`Retrying connection... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return testConnection(retries - 1, delay * 2);
    }
    
    throw error;
  } finally {
    client.release();
  }
};

// Close the pool
const close = async () => {
  try {
    await pool.end();
    console.log('Database connection pool closed');
  } catch (error) {
    console.error('Error closing database pool:', error);
  }
};

// Export the pool and models
module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  testConnection,
  close,
  // Export models
  User,
};
