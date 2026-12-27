const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { timestamps } = require('./options');

const Driver = sequelize.define(
  'drivers',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    identity_number: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },
    license_number: { type: DataTypes.STRING(50), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: true },
    hire_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { ...timestamps, tableName: 'drivers' },
);

module.exports = Driver;
