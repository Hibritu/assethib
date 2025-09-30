require('dotenv').config();
const { Pool } = require('pg');

console.log('🔍 Simple Database Connection Test');
console.log('================================');

// Parse and clean the DATABASE_URL
let databaseUrl = process.env.DATABASE_URL;
console.log('Original DATABASE_URL:', databaseUrl ? 'Found' : 'Missing');

if (!databaseUrl) {
  console.error('❌ DATABASE_URL not found in environment variables');
  process.exit(1);
}

// Remove problematic parameters
if (databaseUrl.includes('channel_binding=require')) {
  console.log('🔧 Removing channel_binding parameter...');
  databaseUrl = databaseUrl.replace('&channel_binding=require', '').replace('channel_binding=require&', '');
}

// Parse URL for display
const dbUrl = new URL(databaseUrl);
console.log('Connection details:');
console.log('  Host:', dbUrl.hostname);
console.log('  Port:', dbUrl.port || 5432);
console.log('  Database:', dbUrl.pathname.split('/').pop());
console.log('  SSL Mode:', dbUrl.searchParams.get('sslmode') || 'require');

// Test different connection configurations
const testConfigs = [
  {
    name: 'Basic Connection',
    config: {
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false }
    }
  },
  {
    name: 'Extended Timeout',
    config: {
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 60000,
      query_timeout: 30000,
      statement_timeout: 30000
    }
  },
  {
    name: 'Minimal Pool',
    config: {
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: false },
      max: 1,
      min: 0,
      connectionTimeoutMillis: 60000
    }
  }
];

async function testConnection(config, name) {
  console.log(`\n🧪 Testing: ${name}`);
  console.log('─'.repeat(40));
  
  const pool = new Pool(config);
  
  try {
    console.log('⏳ Connecting...');
    const start = Date.now();
    
    const client = await pool.connect();
    const connectTime = Date.now() - start;
    console.log(`✅ Connected in ${connectTime}ms`);
    
    try {
      console.log('⏳ Running test query...');
      const queryStart = Date.now();
      const result = await client.query('SELECT NOW() as current_time, version() as version');
      const queryTime = Date.now() - queryStart;
      
      console.log(`✅ Query completed in ${queryTime}ms`);
      console.log('📅 Database time:', result.rows[0].current_time);
      console.log('🗄️ PostgreSQL version:', result.rows[0].version.split(' ')[0]);
      
      return true;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('🔍 Error code:', error.code);
    return false;
  } finally {
    await pool.end();
  }
}

async function runTests() {
  console.log('\n🚀 Starting connection tests...\n');
  
  let successCount = 0;
  
  for (const { config, name } of testConfigs) {
    const success = await testConnection(config, name);
    if (success) successCount++;
    
    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n📊 Test Results');
  console.log('═'.repeat(40));
  console.log(`✅ Successful: ${successCount}/${testConfigs.length}`);
  console.log(`❌ Failed: ${testConfigs.length - successCount}/${testConfigs.length}`);
  
  if (successCount === 0) {
    console.log('\n🚨 All tests failed. Possible issues:');
    console.log('   1. Database server is down');
    console.log('   2. Network connectivity issues');
    console.log('   3. Invalid credentials');
    console.log('   4. SSL configuration problems');
    console.log('   5. Firewall blocking connection');
  } else {
    console.log('\n✅ At least one configuration worked!');
  }
}

// Run the tests
runTests().catch(error => {
  console.error('💥 Test runner failed:', error);
  process.exit(1);
});
