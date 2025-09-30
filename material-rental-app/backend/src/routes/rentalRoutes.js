const express = require('express');
const router = express.Router();
const { approveRentalRequest } = require('../controllers/rentalController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');
const {
  createRentalRequest,
  getRentalRequests,
  updateRental,
  getRentalById,
  deleteRentalRequest,
  completeRentalRequest
} = require('../controllers/rentalController');

router.patch(
  '/rentals/:id/approve',
  authMiddleware,
  adminMiddleware,
  approveRentalRequest
);
// Route to create a rental request
router.post('/rentals',authMiddleware ,createRentalRequest);
router.patch('/rentals/:id/complete', authMiddleware, completeRentalRequest); 
// Route to get all rental requests
router.get('/rentals', getRentalRequests);

// Route to update rental status
router.put('/rentals/:id', updateRental);

// Route to get rental details by ID
router.get('/rentals/:id', getRentalById);
router.delete('/rentals/:id', deleteRentalRequest);

module.exports = router;