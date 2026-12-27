const xss = require('xss');
const { HttpError } = require('./errors');

const dangerousKeys = new Set(['__proto__', 'prototype', 'constructor']);

function sanitizeRequestBody(value) {
  if (typeof value === 'string') {
    return xss(value, {
      whiteList: {},
      stripIgnoreTag: true,
      stripIgnoreTagBody: ['script', 'style'],
    });
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeRequestBody);
  }

  if (value && typeof value === 'object') {
    const sanitized = Object.create(null);
    for (const [key, nestedValue] of Object.entries(value)) {
      if (dangerousKeys.has(key)) {
        throw new HttpError(400, 'A requisição contém uma propriedade inválida.');
      }
      sanitized[key] = sanitizeRequestBody(nestedValue);
    }
    return sanitized;
  }

  return value;
}

function sanitizeBody(req, res, next) {
  try {
    req.body = sanitizeRequestBody(req.body);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { sanitizeBody, sanitizeRequestBody };
