import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveSeedPassword } from './seed-policy.js';

test('demo seed requires an explicit opt-in and non-production environment', () => {
  assert.throws(
    () => resolveSeedPassword('true', 'production', 'LongEnoughPassword!'),
    /cannot run with NODE_ENV=production/,
  );
  assert.throws(
    () => resolveSeedPassword(undefined, 'development', 'LongEnoughPassword!'),
    /ALLOW_DEMO_SEED=true/,
  );
});

test('demo seed accepts a bounded password after opt-in', () => {
  assert.equal(
    resolveSeedPassword('true', 'development', 'LongEnoughPassword!'),
    'LongEnoughPassword!',
  );
  assert.throws(
    () => resolveSeedPassword('true', 'development', 'short'),
    /between 12 and 72 characters/,
  );
});
