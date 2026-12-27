const { User } = require('../models');
const { HttpError } = require('../errors');

async function me(req, res) {
  const user = await User.findByPk(req.userId, {
    attributes: ['id', 'name', 'email', 'status', 'created_at'],
  });
  if (!user || user.status !== 'ACTIVE') {
    throw new HttpError(401, 'Utilizador não encontrado ou inativo.');
  }
  res.json({ data: user });
}

module.exports = { me };
