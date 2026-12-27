const { HttpError } = require('./errors');

const BIGINT_MAX = 9223372036854775807n;
const INTEGER_MAX = 2147483647n;
const ID_PATTERN = /^[1-9]\d{0,18}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DECIMAL_PATTERN = /^-?\d{1,13}(?:\.\d{1,2})?$/;

function invalid(field) {
  throw new HttpError(400, `O campo "${field}" é inválido.`);
}

function parseId(value, field = 'id', integer = false) {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) invalid(field);
  const normalized = typeof value === 'number' ? String(value) : value;
  if (
    typeof normalized !== 'string' ||
    !ID_PATTERN.test(normalized) ||
    BigInt(normalized) > (integer ? INTEGER_MAX : BIGINT_MAX)
  ) {
    invalid(field);
  }
  return normalized;
}

function validateValue(field, value, rule) {
  if (value === null && rule.nullable) return null;
  if (typeof value !== 'string' && typeof value !== 'number') invalid(field);

  const text = typeof value === 'string' ? value.trim() : String(value);
  switch (rule.type) {
    case 'string':
    case 'text': {
      const max = rule.type === 'text' ? 10000 : rule.max;
      if (typeof value !== 'string' || text.length === 0 || text.length > max) {
        invalid(field);
      }
      if (rule.type === 'email' && !EMAIL_PATTERN.test(text)) invalid(field);
      return text;
    }
    case 'email':
      if (
        typeof value !== 'string' ||
        text.length > rule.max ||
        !EMAIL_PATTERN.test(text)
      ) {
        invalid(field);
      }
      return text.toLowerCase();
    case 'bigint':
      return parseId(value, field);
    case 'integer':
      return parseId(value, field, true);
    case 'year': {
      if (!/^\d{4}$/.test(text)) invalid(field);
      const year = Number(text);
      if (year < 1900 || year > 2100) invalid(field);
      return year;
    }
    case 'decimal':
      if (!DECIMAL_PATTERN.test(text)) invalid(field);
      return text;
    case 'date': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) invalid(field);
      const parsed = new Date(`${text}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== text) {
        invalid(field);
      }
      return text;
    }
    case 'datetime': {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(text)) {
        invalid(field);
      }
      const parsed = new Date(text);
      if (Number.isNaN(parsed.getTime())) invalid(field);
      return parsed;
    }
    case 'enum':
      if (!rule.values.includes(text)) invalid(field);
      return text;
    default:
      throw new Error(`Tipo de validação desconhecido para "${field}".`);
  }
}

function validatePayload(body, fields, required = []) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'O corpo da requisição deve ser um objeto JSON.');
  }

  for (const key of Object.keys(body)) {
    if (!Object.prototype.hasOwnProperty.call(fields, key)) {
      throw new HttpError(400, 'A requisição contém um campo não permitido.');
    }
  }

  for (const field of required) {
    if (!Object.prototype.hasOwnProperty.call(body, field) || body[field] === '') {
      throw new HttpError(400, `O campo "${field}" é obrigatório.`);
    }
  }

  const values = {};
  for (const [field, value] of Object.entries(body)) {
    values[field] = validateValue(field, value, fields[field]);
  }
  return values;
}

module.exports = { parseId, validatePayload };
