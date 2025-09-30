module.exports = (sequelize, DataTypes) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    rentalId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Rentals',
        key: 'id',
      },
    },
    senderId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
  }, {
    timestamps: true,
    tableName: 'Messages',
  });

  Message.associate = (models) => {
    Message.belongsTo(models.Rental, { as: 'rental', foreignKey: 'rentalId' });
    Message.belongsTo(models.User, { as: 'sender', foreignKey: 'senderId' });
  };

  return Message;
};
