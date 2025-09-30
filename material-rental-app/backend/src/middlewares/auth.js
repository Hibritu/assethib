const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = {
  authMiddleware: async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return res.status(401).json({ message: 'Invalid token - user not found' });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ 
        message: 'Authentication failed',
        error: error.message
      });
    }
  },

  adminMiddleware: (req, res, next) => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }
    next();
  }
};