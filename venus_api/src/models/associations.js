function associateModels({
  Category,
  DailyOperation,
  Driver,
  FinancialMovement,
  Motorcycle,
  MovementType,
  PaymentMethod,
  User,
}) {
  User.hasMany(DailyOperation, { foreignKey: 'user_id' });
  DailyOperation.belongsTo(User, { foreignKey: 'user_id' });
  Motorcycle.hasMany(DailyOperation, { foreignKey: 'motorcycle_id' });
  DailyOperation.belongsTo(Motorcycle, { foreignKey: 'motorcycle_id' });
  Driver.hasMany(DailyOperation, { foreignKey: 'driver_id' });
  DailyOperation.belongsTo(Driver, { foreignKey: 'driver_id' });

  Motorcycle.hasMany(FinancialMovement, { foreignKey: 'motorcycle_id' });
  FinancialMovement.belongsTo(Motorcycle, { foreignKey: 'motorcycle_id' });
  Driver.hasMany(FinancialMovement, { foreignKey: 'driver_id' });
  FinancialMovement.belongsTo(Driver, { foreignKey: 'driver_id' });
  DailyOperation.hasMany(FinancialMovement, { foreignKey: 'operation_id' });
  FinancialMovement.belongsTo(DailyOperation, { foreignKey: 'operation_id' });
  Category.hasMany(FinancialMovement, { foreignKey: 'category_id' });
  FinancialMovement.belongsTo(Category, { foreignKey: 'category_id' });
  MovementType.hasMany(Category, { foreignKey: 'movement_type_id' });
  Category.belongsTo(MovementType, { foreignKey: 'movement_type_id' });
  MovementType.hasMany(FinancialMovement, { foreignKey: 'movement_type_id' });
  FinancialMovement.belongsTo(MovementType, { foreignKey: 'movement_type_id' });
  PaymentMethod.hasMany(FinancialMovement, { foreignKey: 'payment_method_id' });
  FinancialMovement.belongsTo(PaymentMethod, { foreignKey: 'payment_method_id' });
  User.hasMany(FinancialMovement, { foreignKey: 'user_id' });
  FinancialMovement.belongsTo(User, { foreignKey: 'user_id' });
}

module.exports = associateModels;
