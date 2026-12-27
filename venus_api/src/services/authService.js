const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { User } = require('../models');
const { HttpError } = require('../errors');
const { sanitizeRequestBody } = require('../security');
const { jwtSecret } = require('../auth');

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;

async function loginWithGoogle(idToken) {
  if (!googleClient || !googleClientId) {
    throw new HttpError(503, 'O login Google não está configurado.');
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken,
      audience: googleClientId,
    });
  } catch (error) {
    console.error('Falha ao validar ID token Google:', error);
    throw new HttpError(401, 'Token Google inválido.');
  }

  const profile = ticket.getPayload();
  if (!profile || !profile.sub || !profile.email || profile.email_verified !== true) {
    throw new HttpError(401, 'A conta Google não possui um email verificado.');
  }

  const [user] = await User.findOrCreate({
    where: { email: profile.email.toLowerCase() },
    defaults: {
      name: (sanitizeRequestBody(profile.name || profile.email) || profile.email).slice(0, 150),
      email: profile.email.toLowerCase(),
      status: 'ACTIVE',
    },
  });

  if (user.status !== 'ACTIVE') {
    throw new HttpError(403, 'Esta conta está inativa.');
  }

  const token = jwt.sign(
    { sub: String(user.id) },
    jwtSecret,
    { algorithm: 'HS256', expiresIn: process.env.JWT_EXPIRES_IN || '1h' },
  );

  return {
    token,
    tokenType: 'Bearer',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    user: {
      id: String(user.id),
      name: user.name,
      email: user.email,
      status: user.status,
    },
  };
}

module.exports = { loginWithGoogle };
