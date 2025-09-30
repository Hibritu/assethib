const { Rental, Message, User } = require('../models');

// Helper function to check if user can access chat
const canAccessChat = (rental, userId, userRole) => {
  return userRole === 'admin' || rental.userId === userId;
};

exports.listMessages = async (req, res) => {
  try {
    const { id: rentalId } = req.params;
    const { id: userId, role: userRole } = req.user;

    // Find the rental and verify access
    const rental = await Rental.findByPk(rentalId);
    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    if (rental.status !== 'approved') {
      return res.status(403).json({ message: 'Chat is only available for approved rentals' });
    }

    if (!canAccessChat(rental, userId, userRole)) {
      return res.status(403).json({ message: 'Not authorized to access this chat' });
    }

    // Get messages with sender info
    const messages = await Message.findAll({
      where: { rentalId },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'username', 'email', 'role'] }
      ],
      order: [['createdAt', 'ASC']]
    });

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Error fetching messages', error: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { id: rentalId } = req.params;
    const { content } = req.body;
    const { id: userId, role: userRole } = req.user;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Find the rental and verify access
    const rental = await Rental.findByPk(rentalId);
    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    if (rental.status !== 'approved') {
      return res.status(403).json({ message: 'Chat is only available for approved rentals' });
    }

    if (!canAccessChat(rental, userId, userRole)) {
      return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
    }

    // Create the message
    const message = await Message.create({
      content: content.trim(),
      rentalId,
      senderId: userId
    });

    // Get the message with sender info
    const messageWithSender = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'username', 'email', 'role'] }
      ]
    });

    res.status(201).json(messageWithSender);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Error sending message', error: error.message });
  }
};
