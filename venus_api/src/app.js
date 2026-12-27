require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const apiRouter = require('./routes/routes');
const { sanitizeBody } = require('./security');
const { HttpError } = require('./errors');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '32kb', strict: true }));
app.use(sanitizeBody);
app.use(apiRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({ error: 'Já existe um registo com estes dados.' });
  }
  if (error instanceof ForeignKeyConstraintError || error instanceof ValidationError) {
    return res.status(400).json({ error: 'Os dados não são válidos para este registo.' });
  }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'O corpo JSON da requisição é inválido.' });
  }

  console.error(error);
  return res.status(500).json({ error: 'Erro interno do servidor.' });
});

module.exports = app;