require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load('./swagger/swagger.yaml');
const { testConnection } = require('./models');

// Import routes
const adminRoutes = require('./routes/adminRoutes');
const materialRoutes = require('./routes/materialRoutes');
const rentalRoutes = require('./routes/rentalRoutes');
const chatRoutes = require('./routes/chatRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const authRoutes = require('./routes/authRoutes');
const passwordRoutes = require('./routes/passwordRoutes');

const app = express();

// ---------- Middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- CORS ----------
const corsOptions = {
  origin: [
    'http://localhost:5173',  // Vite dev server
    'http://127.0.0.1:5173',
    'http://10.161.168.230:5173', // Your machine LAN IP
    'http://localhost:3000', // if frontend served on 3000
  ],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Extra security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // Allow cross-origin methods/headers for simple testing
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// ---------- Routes ----------
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/password', passwordRoutes);

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// ---------- Start Server ----------
const PORT = process.env.PORT || 5007;

(async () => {
  try {
    console.log('🚀 Starting Material Rental App Backend...');
    
    // Test DB connection before starting with retry logic
    console.log('🔍 Testing database connection...');
    await testConnection();
    console.log('✅ Database connection successful');

    // Listen on all interfaces
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 API Documentation available at http://localhost:${PORT}/api-docs`);
      console.log(`🌐 Health check available at http://localhost:${PORT}/health`);
      console.log(`📱 Frontend should connect to: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.error('🔧 Troubleshooting tips:');
    console.error('   1. Check if DATABASE_URL is correct in .env file');
    console.error('   2. Verify database server is accessible');
    console.error('   3. Check network connectivity');
    console.error('   4. Ensure SSL certificates are valid');
    
    // Don't exit immediately, allow for manual retry
    console.log('⏳ Server will retry database connection on next request...');
    
    // Start server anyway but with limited functionality
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`⚠️  Server running on port ${PORT} (DATABASE OFFLINE)`);
      console.log(`🔄 Database will be retried on API requests`);
    });
  }
})();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = app;
