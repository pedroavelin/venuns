const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeRequestBody } = require('../src/security');
const { parseId, validatePayload } = require('../src/validation');

test('remove markup and script content from request text', () => {
  const sanitized = sanitizeRequestBody({
    notes: '<script>alert(1)</script><img src=x onerror=alert(1)>Seguro',
  });

  assert.equal(sanitized.notes, 'Seguro');
});

test('rejects SQL injection strings instead of using them as identifiers', () => {
  assert.throws(() => parseId('1 OR 1=1'), /id/);
  assert.throws(() => parseId(Number.MAX_SAFE_INTEGER + 1), /id/);
});

test('rejects unlisted fields so clients cannot change ownership', () => {
  assert.throws(
    () =>
      validatePayload(
        { motorcycle_id: '1', user_id: '2' },
        { motorcycle_id: { type: 'bigint' } },
      ),
    /campo não permitido/,
  );
});

test('rejects dangerous object keys during request sanitization', () => {
  const body = JSON.parse('{"__proto__":{"isAdmin":true}}');
  assert.throws(() => sanitizeRequestBody(body), /propriedade inválida/);
});
