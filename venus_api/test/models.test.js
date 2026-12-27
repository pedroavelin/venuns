const test = require('node:test');
const assert = require('node:assert/strict');
const models = require('../src/models');

test('registers every schema entity through the models index', () => {
  assert.deepEqual(Object.keys(models).sort(), [
    'Category',
    'DailyOperation',
    'Driver',
    'FinancialMovement',
    'Motorcycle',
    'MovementType',
    'PaymentMethod',
    'User',
  ]);
});

test('keeps the declared Sequelize relationships attached', () => {
  const relationships = [
    [models.User, models.DailyOperation],
    [models.Motorcycle, models.DailyOperation],
    [models.Driver, models.DailyOperation],
    [models.DailyOperation, models.FinancialMovement],
    [models.Category, models.FinancialMovement],
    [models.MovementType, models.Category],
    [models.PaymentMethod, models.FinancialMovement],
    [models.User, models.FinancialMovement],
  ];

  for (const [source, target] of relationships) {
    assert.ok(
      Object.values(source.associations).some((association) => association.target === target),
      `${source.name} should be associated with ${target.name}`,
    );
  }
});
