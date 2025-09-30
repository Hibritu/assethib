require('dotenv').config();
console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Exists' : 'Missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Exists' : 'Missing');
