import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveJwtSecret } from './config.js';

test('production requires a configured JWT secret of at least 32 characters', () => {
  assert.throws(() => resolveJwtSecret(undefined, 'production'), /at least 32 characters/);
  assert.throws(() => resolveJwtSecret('too-short', 'production'), /at least 32 characters/);
  assert.equal(resolveJwtSecret('a'.repeat(32), 'production'), 'a'.repeat(32));
});

test('development keeps a local fallback when no JWT secret is configured', () => {
  assert.equal(
    resolveJwtSecret(undefined, 'development'),
    'local-development-secret-change-before-production',
  );
});
