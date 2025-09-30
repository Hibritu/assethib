const express = require('express');
const User = require('../models/User');
const { addMaterial, approveRentalRequest } = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');
const { getAllMaterials } = require('../controllers/materialController');
const router = express.Router();

router.post('/materials', adminMiddleware, addMaterial);
//router.post('/rentals/:id/approve', adminMiddleware, approveRentalRequest);

router.get('/materials', getAllMaterials);

// Get all users (admin only)
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {


    res.status(500).json({ message: 'Error retrieving users', error });

  }
});

module.exports = router;