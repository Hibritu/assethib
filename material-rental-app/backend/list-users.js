require('dotenv').config();
const { User } = require('./src/models');

async function listUsers() {
  try {
    console.log('Connecting to database...');
    
    const users = await User.findAll({
      attributes: ['id', 'email', 'username', 'role', 'is_verified'],
      raw: true
    });
    
    console.log('\nUsers in the database:');
    console.table(users);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    const { sequelize } = require('./src/models');
    await sequelize.close();
  }
}

listUsers();
