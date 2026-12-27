const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const { timestamps } = require('./options');

const FinancialMovement = sequelize.define(
  'financial_movements',
  {
    id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    motorcycle_id: { type: DataTypes.BIGINT, allowNull: false },
    driver_id: { type: DataTypes.BIGINT, allowNull: true },
    operation_id: { type: DataTypes.BIGINT, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: false },
    movement_type_id: { type: DataTypes.INTEGER, allowNull: false },
    payment_method_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.BIGINT, allowNull: false },
    amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
    movement_date: { type: DataTypes.DATE, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    reference: { type: DataTypes.STRING(100), allowNull: true },
  },
  { ...timestamps, tableName: 'financial_movements' },
);

module.exports = FinancialMovement;
