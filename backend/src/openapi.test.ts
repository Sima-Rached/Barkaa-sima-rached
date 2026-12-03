import assert from 'node:assert/strict';
import test from 'node:test';
import { openApiDocument } from './openapi.js';

test('OpenAPI document uses Bearer authentication', () => {
  assert.equal(
    openApiDocument.components.securitySchemes.bearerAuth.scheme,
    'bearer',
  );
});

test('OpenAPI document contains primary Phase 2 and 3 routes', () => {
  assert.ok(openApiDocument.paths['/auth/login']);
  assert.ok(openApiDocument.paths['/categories']);
  assert.ok(openApiDocument.paths['/offers']);
  assert.ok(openApiDocument.paths['/orders']);
});
