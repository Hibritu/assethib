require('dotenv').config();
const { Sequelize } = require('sequelize');

console.log('Testing database connection...');
console.log('Using DATABASE_URL:', process.env.DATABASE_URL ? 'Found' : 'Not found');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: console.log,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Successfully connected to the database!');
    
    // Try a simple query
    const [results] = await sequelize.query('SELECT version()');
    console.log('Database version:', results[0].version);
    
  } catch (error) {
    console.error('Failed to connect to the database:', error);
  } finally {
    await sequelize.close();
  }
}

testConnection();
