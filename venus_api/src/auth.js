const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { User } = require('./models');
const { HttpError } = require('./errors');

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
  throw new Error('JWT_SECRET deve ter pelo menos 32 bytes.');
}

const googleLoginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

async function authenticate(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = /^Bearer ([^\s]+)$/.exec(authorization);
  if (!match) return next(new HttpError(401, 'Token Bearer obrigatório.'));

  let userId;
  try {
    const payload = jwt.verify(match[1], jwtSecret, { algorithms: ['HS256'] });
    if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
      throw new Error('Invalid token subject');
    }
    userId = payload.sub;
  } catch {
    return next(new HttpError(401, 'Token inválido ou expirado.'));
  }

  try {
    const user = await User.findByPk(userId, { attributes: ['status'] });
    if (!user || user.status !== 'ACTIVE') {
      return next(new HttpError(401, 'Utilizador não encontrado ou inativo.'));
    }
    req.userId = userId;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { authenticate, googleLoginLimit, jwtSecret };
