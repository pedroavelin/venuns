const models = {
  Category: require('./category'),
  DailyOperation: require('./dailyOperation'),
  Driver: require('./driver'),
  FinancialMovement: require('./financialMovement'),
  Motorcycle: require('./motorcycle'),
  MovementType: require('./movementType'),
  PaymentMethod: require('./paymentMethod'),
  User: require('./user'),
};

require('./associations')(models);

module.exports = models;
