module.exports = (sequelize, DataTypes) => {
  const Material = sequelize.define('Material', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notNull: { msg: 'Name is required' },
        notEmpty: { msg: 'Name cannot be empty' },
        len: {
          args: [1, 100],
          msg: 'Name must be between 1 and 100 characters'
        }
      }
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notNull: { msg: 'Type is required' },
        notEmpty: { msg: 'Type cannot be empty' },
        len: {
          args: [1, 50],
          msg: 'Type must be between 1 and 50 characters'
        }
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        min: {
          args: [0],
          msg: 'Quantity cannot be negative'
        }
      }
    },
    location: {
      type: DataTypes.STRING(100),
      allowNull: true,
      validate: {
        len: {
          args: [0, 100],
          msg: 'Location cannot exceed 100 characters'
        }
      }
    },
    qrDataString: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notNull: { msg: 'QR Data String is required' },
        notEmpty: { msg: 'QR Data String cannot be empty' }
      }
    },
    qrCodeData: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notNull: { msg: 'QR Code Data is required' },
        notEmpty: { msg: 'QR Code Data cannot be empty' }
      }
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: { msg: 'Image URL must be a valid URL' }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      },
      validate: {
        notNull: { msg: 'Created By is required' }
      }
    }
  }, {
    timestamps: true,
    indexes: [
      {
        name: 'materials_search_idx',
        fields: ['name', 'type', 'location'],
        using: 'GIN',
        operator: 'gin_trgm_ops'
      },
      {
        unique: true,
        fields: ['qrDataString']
      }
    ]
  });

  // Class method for searching materials
  Material.search = async function(query) {
    const { Op } = require('sequelize');
    
    return await this.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${query}%` } },
          { type: { [Op.iLike]: `%${query}%` } },
          { location: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } }
        ]
      },
      order: [
        [
          sequelize.literal(`
            CASE 
              WHEN name ILIKE '%${query}%' THEN 1
              WHEN type ILIKE '%${query}%' THEN 2
              WHEN location ILIKE '%${query}%' THEN 3
              ELSE 4
            END
          `),
          'ASC'
        ]
      ]
    });
  };

  return Material;
};
