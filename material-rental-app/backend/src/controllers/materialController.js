const Material = require('../models/Material');
const QRCode = require('qrcode');
const shortId = require('shortid');
const crypto = require('crypto');

// Must be exactly 16 characters (AES-128 key)
const SECRET_KEY = 'MySecureKey12345';

// AES-128-CBC encryption (Base64 output)
const encryptAES = (text, keyString) => {
  const key = Buffer.from(keyString, 'utf8'); // 16 bytes
  const iv = Buffer.alloc(16, 0); // 16-byte IV (all zeros)
  const cipher = crypto.createCipheriv('aes-128-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return encrypted;
};


// ✅ Get all materials (Sequelize)
exports.getAllMaterials = async (req, res) => {
  try {
    const materials = await Material.findAll();
    res.status(200).json(materials);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving materials', error: error.message });
  }
};

// ✅ Get material by ID (Sequelize, UUID)
exports.getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await Material.findByPk(id);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(200).json(material);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving material', error: error.message });
  }
};

// ✅ Create new material with encrypted QR (Sequelize)
exports.createMaterial = async (req, res) => {
  try {
    const { name, type, quantity, location, description } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }

    const qrDataString = shortId.generate();

    const timestamp = new Date().toLocaleString('en-US', {
      timeZone: 'Africa/Addis_Ababa',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    // ✅ Create a formatted string for QR
 const displayText =
  `Name: ${name || 'N/A'}\n` +
  `Type: ${type || 'N/A'}\n` +
  `Location: ${location || 'N/A'}\n` +
  `Description: ${description || 'N/A'}\n` +
  `Serial Number: ${qrDataString}\n` +
  `Timestamp: ${timestamp}`;

// Remove leading/trailing spaces

    // 🔐 Encrypt the formatted string
    const encryptedQRData = encryptAES(displayText, SECRET_KEY);
    
// Inside your createMaterial function in Node.js
const qrCodeData = await QRCode.toDataURL(encryptedQRData, {
  errorCorrectionLevel: 'H', // This is the key change
  margin: 1,
});
    const newMaterial = await Material.create({
      name,
      type,
      quantity: quantity ? Number(quantity) : undefined,
      location,
      description,
      qrDataString,
      createdBy: req.user.id,
      qrCodeData,
    });

    res.status(201).json(newMaterial);
  } catch (error) {
    res.status(500).json({ message: 'Error creating material', error: error.message });
  }
};
// ✅ Update material by ID (Sequelize)
exports.updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const [count] = await Material.update(updateData, { where: { id } });
    if (count === 0) {
      return res.status(404).json({ message: 'Material not found' });
    }
    const updated = await Material.findByPk(id);
    res.status(200).json(updated);
  } catch (error) {
    console.error('Update error:', error);
    res.status(400).json({ message: 'Error updating material', error: error.message });
  }
};

// ✅ Delete material by ID (Sequelize)
exports.deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = await Material.destroy({ where: { id } });
    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(200).json({
      message: 'Material deleted successfully',
      deletedId: id,
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Error deleting material', error: error.message });
  }
};