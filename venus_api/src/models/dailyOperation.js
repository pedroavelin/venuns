const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { timestamps } = require('./options');

const DailyOperation = sequelize.define(
  'daily_operations',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    motorcycle_id: { type: DataTypes.BIGINT, allowNull: false },
    driver_id: { type: DataTypes.BIGINT, allowNull: false },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    operation_date: { type: DataTypes.DATEONLY, allowNull: false },
    daily_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { ...timestamps, tableName: 'daily_operations', updatedAt: false },
);

module.exports = DailyOperation;
