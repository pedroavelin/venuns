const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { timestamps } = require('./options');

const Motorcycle = sequelize.define(
  'motorcycles',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    registration_number: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    brand: { type: DataTypes.STRING(80), allowNull: false },
    model: { type: DataTypes.STRING(80), allowNull: false },
    year: { type: DataTypes.SMALLINT, allowNull: false },
    color: { type: DataTypes.STRING(40), allowNull: false },
    chassis_number: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    engine_number: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    acquisition_date: { type: DataTypes.DATEONLY, allowNull: true },
    acquisition_value: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    daily_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'SOLD'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { ...timestamps, tableName: 'motorcycles' },
);

module.exports = Motorcycle;
