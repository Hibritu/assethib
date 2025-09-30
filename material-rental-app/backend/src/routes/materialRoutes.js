const express = require('express');
const router = express.Router();
const Material = require('../models/Material'); 
const materialController = require('../controllers/materialController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

// Public routes
router.get('/', materialController.getAllMaterials);
// Place the QR route BEFORE the generic id route to avoid being shadowed
router.get('/qr/:qrDataString', async (req, res) => {
  try {
    const material = await Material.findOne({ where: { qrDataString: req.params.qrDataString } });

    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    // Return only the QR code image (base64)
    res.json({
      qrCodeData: material.qrCodeData, // this is the base64 image
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
router.get('/:id', materialController.getMaterialById);

// Protected admin routes
router.post('/', authMiddleware, adminMiddleware, materialController.createMaterial);
router.put('/:id', authMiddleware, adminMiddleware, materialController.updateMaterial);
router.delete('/:id', authMiddleware, adminMiddleware, materialController.deleteMaterial);
// (moved above)

module.exports = router;