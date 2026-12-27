const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { timestamps } = require('./options');

const User = sequelize.define(
  'users',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: true },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'INACTIVE'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
  },
  { ...timestamps, tableName: 'users' },
);

module.exports = User;
