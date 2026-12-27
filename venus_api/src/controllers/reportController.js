const { Op, col, fn } = require('sequelize');
const { FinancialMovement } = require('../models');
const { HttpError } = require('../errors');
const { validatePayload } = require('../validation');

async function financialMovements(req, res) {
  for (const key of Object.keys(req.query)) {
    if (key !== 'period' && key !== 'date') {
      throw new HttpError(400, 'A requisição contém um parâmetro não permitido.');
    }
  }
  const { period, date } = validatePayload(
    req.query,
    {
      period: { type: 'enum', values: ['week', 'month', 'year'] },
      date: { type: 'date' },
    },
    ['period', 'date'],
  );

  const start = new Date(`${date}T00:00:00.000Z`);
  if (period === 'week') {
    const daysSinceMonday = (start.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  } else if (period === 'month') {
    start.setUTCDate(1);
  } else {
    start.setUTCMonth(0, 1);
  }

  const end = new Date(start);
  if (period === 'week') end.setUTCDate(end.getUTCDate() + 7);
  if (period === 'month') end.setUTCMonth(end.getUTCMonth() + 1);
  if (period === 'year') end.setUTCFullYear(end.getUTCFullYear() + 1);

  const movements = await FinancialMovement.findAll({
    attributes: ['movement_type_id', [fn('SUM', col('amount')), 'total']],
    where: {
      user_id: req.userId,
      movement_date: { [Op.gte]: start, [Op.lt]: end },
    },
    group: ['movement_type_id'],
    order: [['movement_type_id', 'ASC']],
  });

  const totalCents = movements.reduce((total, movement) => {
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(movement.get('total')));
    if (!match) throw new Error('A base de dados devolveu um total financeiro inválido.');
    const [, sign, whole, fraction = ''] = match;
    const absoluteCents =
      BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0').slice(0, 2));
    return total + (sign === '-' ? -absoluteCents : absoluteCents);
  }, 0n);
  const sign = totalCents < 0n ? '-' : '';
  const absoluteCents = totalCents < 0n ? -totalCents : totalCents;
  const total = `${sign}${absoluteCents / 100n}.${String(absoluteCents % 100n).padStart(2, '0')}`;

  res.json({
    data: {
      period,
      date,
      from: start.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
      total,
      byMovementType: movements,
    },
  });
}

module.exports = { financialMovements };
