const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const MovementType = sequelize.define(
  'movement_types',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  },
  { tableName: 'movement_types', timestamps: false },
);

module.exports = MovementType;
