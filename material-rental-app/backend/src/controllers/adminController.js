const Material = require('../models/Material');
const Rental = require('../models/Rental');

// Add a new material
exports.addMaterial = async (req, res) => {
    try {
        const { name, type, qrCodeData } = req.body;
        const newMaterial = new Material({ name, type, qrCodeData });
        await newMaterial.save();
        res.status(201).json({ message: 'Material added successfully', material: newMaterial });
    } catch (error) {
        res.status(500).json({ message: 'Error adding material', error: error.message });
    }
};

// Approve a rental request
exports.approveRentalRequest = async (req, res) => {
    try {
        const { rentalId } = req.params;
        const rental = await Rental.findById(rentalId);
        
        if (!rental) {
            return res.status(404).json({ message: 'Rental request not found' });
        }

        rental.status = 'approved';
        await rental.save();
        res.status(200).json({ message: 'Rental request approved', rental });
    } catch (error) {
        res.status(500).json({ message: 'Error approving rental request', error: error.message });
    }
};

// Reject a rental request
exports.rejectRentalRequest = async (req, res) => {
    try {
        const { rentalId } = req.params;
        const rental = await Rental.findById(rentalId);
        
        if (!rental) {
            return res.status(404).json({ message: 'Rental request not found' });
        }

        rental.status = 'rejected';
        await rental.save();
        res.status(200).json({ message: 'Rental request rejected', rental });
    } catch (error) {
        res.status(500).json({ message: 'Error rejecting rental request', error: error.message });
    }
};