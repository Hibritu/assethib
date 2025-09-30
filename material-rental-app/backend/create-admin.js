require('dotenv').config();
const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

// Initialize Sequelize with your DATABASE_URL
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

// Define User model
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user'
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  email_otp: DataTypes.STRING,
  email_otp_expires_at: DataTypes.DATE
}, {
  tableName: 'Users',
  timestamps: true
});

async function createAdmin() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connected successfully');

    // Sync models
    await User.sync();
    console.log('User model synced');

    const adminEmail = 'diresshibritu1@gmail.com';
    const adminUsername = 'admin';
    const adminPassword = 'Admin@12345';
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Check if admin exists
    let admin = await User.findOne({ where: { email: adminEmail } });
    
    if (admin) {
      console.log('Admin already exists, updating...');
      await admin.update({
        username: adminUsername,
        password: hashedPassword,
        role: 'admin',
        is_verified: true
      });
      console.log('Admin account updated successfully');
    } else {
      console.log('Creating new admin account...');
      admin = await User.create({
        username: adminUsername,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        is_verified: true
      });
      console.log('Admin account created successfully');
    }

    console.log('Admin details:', {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      is_verified: admin.is_verified
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

// Run the function
createAdmin();
