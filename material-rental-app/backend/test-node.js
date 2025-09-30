// Simple script to test Node.js environment
console.log('Node.js is working!');
console.log('Environment:');
console.log('- Node version:', process.version);
console.log('- Platform:', process.platform);
console.log('- Current directory:', process.cwd());

// Test environment variables
console.log('\nEnvironment variables:');
console.log('- NODE_ENV:', process.env.NODE_ENV);
console.log('- PORT:', process.env.PORT);
console.log('- DATABASE_URL:', process.env.DATABASE_URL ? 'Found' : 'Not found');

// Test making an HTTP request
const https = require('https');

console.log('\nTesting internet connection...');
https.get('https://www.google.com', (res) => {
  console.log('Internet connection test:', `Status: ${res.statusCode}`);
  res.on('data', () => {}); // Consume response data
  res.on('end', () => {
    console.log('Node.js environment test completed successfully!');
  });
}).on('error', (err) => {
  console.error('Internet connection test failed:', err.message);
});
