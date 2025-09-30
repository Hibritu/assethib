const Rental = require('../models/Rental');
const Material = require('../models/Material');

// Create a rental request (Sequelize)
exports.createRentalRequest = async (req, res) => {
  try {
    const { materialId, rentalDuration, notes, quantity } = req.body;

    if (!materialId || !rentalDuration) {
      return res.status(400).json({ message: 'Material ID and rental duration are required' });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userId = req.user.id;
    const userName = req.user.username || req.user.name || 'Unknown';

    const material = await Material.findByPk(materialId);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + parseInt(rentalDuration));

    const rental = await Rental.create({
      materialId,
      materialName: material.name,
      userId,
      userName,
      quantity,
      requestDate: new Date(),
      startDate,
      endDate,
      status: 'pending',
      notes: notes || null,
      returnDate: null,
    });

    res.status(201).json(rental);
  } catch (error) {
    console.error('Error creating rental:', error);
    res.status(500).json({ message: 'Server error creating rental request', error: error.message });
  }
};

exports.completeRentalRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rental = await Rental.findByPk(id);
    if (!rental) return res.status(404).json({ message: 'Rental not found' });

    if (rental.status !== 'approved') {
      return res.status(400).json({ message: `Rental must be approved before it can be completed. Current status: ${rental.status}` });
    }

    await rental.update({ status: 'completed', returnDate: new Date() });
    res.status(200).json({ message: 'Rental marked as completed', data: rental });
  } catch (error) {
    res.status(500).json({ message: 'Error completing rental', error: error.message });
  }
};

exports.approveRentalRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rental = await Rental.findByPk(id);
    if (!rental) return res.status(404).json({ message: 'Rental request not found' });

    if (rental.status !== 'pending') {
      return res.status(400).json({ message: `Rental request is already ${rental.status}` });
    }

    await rental.update({ status: 'approved', approvedBy: req.user.id });
    res.status(200).json({ message: 'Rental request approved successfully', data: rental });
  } catch (error) {
    res.status(500).json({ message: 'Error approving rental request', error: error.message });
  }
};

exports.getRentalRequests = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { rows, count } = await Rental.findAndCountAll({
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({
      success: true,
      count: rows.length,
      page,
      totalPages: Math.ceil(count / limit),
      data: rows,
    });
  } catch (error) {
    console.error('Error fetching rentals:', error);
    res.status(500).json({ success: false, message: 'Error fetching rental requests', error: error.message });
  }
};

exports.updateRental = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (updateData.startDate) updateData.startDate = new Date(updateData.startDate);
    if (updateData.endDate) updateData.endDate = new Date(updateData.endDate);

    const [count] = await Rental.update(updateData, { where: { id } });
    if (count === 0) return res.status(404).json({ message: 'Rental not found' });
    const rental = await Rental.findByPk(id);
    res.status(200).json({ message: 'Rental updated successfully', rental });
  } catch (error) {
    res.status(500).json({ message: 'Error updating rental', error: error.message });
  }
};

exports.getRentalById = async (req, res) => {
  try {
    const rental = await Rental.findByPk(req.params.id);
    if (!rental) return res.status(404).json({ success: false, message: 'Rental request not found' });
    res.json({ success: true, data: rental });
  } catch (error) {
    console.error('Error fetching rental:', error);
    res.status(500).json({ success: false, message: 'Server error', error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

exports.deleteRentalRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Rental.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ message: 'Rental request not found' });
    res.status(200).json({ message: 'Rental request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting rental request', error: error.message });
  }
};
