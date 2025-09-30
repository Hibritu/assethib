const { Pool } = require('pg');
require('dotenv').config();

// Parse DATABASE_URL and remove problematic parameters
let databaseUrl = process.env.DATABASE_URL;
if (databaseUrl.includes('channel_binding=require')) {
  databaseUrl = databaseUrl.replace('&channel_binding=require', '').replace('channel_binding=require&', '');
}

// Log database connection details (without sensitive info)
const dbUrl = new URL(databaseUrl);
console.log('Connecting to database:', {
  host: dbUrl.hostname,
  port: dbUrl.port || 5432,
  database: dbUrl.pathname.split('/').pop(),
  ssl: true
});

// Create a connection pool with optimized settings for Neon
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false,
    sslmode: 'require'
  },
  max: 5, // Reduced max connections for Neon
  min: 0,
  idleTimeoutMillis: 30000, // Increased idle timeout
  connectionTimeoutMillis: 60000, // Increased connection timeout to 60 seconds
  acquireTimeoutMillis: 60000, // Time to wait for connection from pool
  createTimeoutMillis: 60000, // Time to wait for new connection creation
  destroyTimeoutMillis: 5000,
  reapIntervalMillis: 1000,
  createRetryIntervalMillis: 200,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000
});

// Test the connection with retry logic
const testConnection = async (retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      console.log(`🔄 Attempting database connection (attempt ${i + 1}/${retries})...`);
      
      const client = await pool.connect();
      
      try {
        const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
        console.log('✅ Successfully connected to the database');
        console.log('📅 Database time:', result.rows[0].current_time);
        console.log('🗄️ PostgreSQL version:', result.rows[0].pg_version.split(' ')[0]);
        return true;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error(`❌ Connection attempt ${i + 1} failed:`, error.message);
      
      if (i === retries - 1) {
        console.error('🚨 All connection attempts failed. Please check:');
        console.error('   1. Database URL is correct');
        console.error('   2. Database server is running');
        console.error('   3. Network connectivity');
        console.error('   4. SSL configuration');
        throw error;
      }
      
      // Wait before retry (exponential backoff)
      const delay = Math.pow(2, i) * 1000;
      console.log(`⏳ Waiting ${delay}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Handle connection errors gracefully
pool.on('error', (err) => {
  console.error('🚨 Unexpected error on idle client:', err.message);
  // Don't exit immediately, let the app handle it
});

pool.on('connect', (client) => {
  console.log('🔗 New client connected to database');
});

pool.on('remove', (client) => {
  console.log('🔌 Client disconnected from database');
});

// Export the pool and a method to test the connection
module.exports = {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  testConnection,
  pool, // Export pool for transactions
  close: () => pool.end() // Method to close all connections
};