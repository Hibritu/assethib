require('dotenv').config();
const { sequelize, User } = require('./models');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connection established');

    const adminEmail = process.env.ADMIN_EMAIL || 'diresshibritu1@gmail.com';
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    console.log('Checking for existing admin...');
    const existing = await User.findOne({ where: { email: adminEmail } });
    
    if (existing) {
      console.log(`Admin already exists with email ${adminEmail} (id=${existing.id})`);
      console.log('Updating admin details...');
      
      const hashed = await bcrypt.hash(adminPassword, 10);
      await existing.update({
        username: adminUsername,
        password: hashed,
        role: 'admin',
        is_verified: true
      });
      
      console.log('Admin account updated successfully');
      return;
    }

    console.log('Creating new admin account...');
    const hashed = await bcrypt.hash(adminPassword, 10);
    const admin = await User.create({
      username: adminUsername,
      email: adminEmail,
      password: hashed,
      role: 'admin',
      is_verified: true
    });

    console.log('Admin user created:', {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      is_verified: admin.is_verified
    });
  } catch (err) {
    console.error('Seeder failed:', err);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

seedAdmin();
