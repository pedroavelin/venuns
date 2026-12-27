const { loginWithGoogle } = require('../services/authService');
const { validatePayload } = require('../validation');

async function googleLogin(req, res) {
  const { idToken } = validatePayload(
    req.body,
    { idToken: { type: 'string', max: 8192 } },
    ['idToken'],
  );
  const result = await loginWithGoogle(idToken);
  res.json(result);
}

module.exports = { googleLogin };
