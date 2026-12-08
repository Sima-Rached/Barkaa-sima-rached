import assert from 'node:assert/strict';
import test from 'node:test';
import { hashPassword, verifyPassword } from './auth-password.js';

test('passwords are stored as hashes and verified without exposing the original value', async () => {
  const password = 'a-long-demo-password';
  const passwordHash = await hashPassword(password);
  assert.notEqual(passwordHash, password);
  assert.match(passwordHash, /^\$2[aby]\$/);
  assert.equal(await verifyPassword(password, passwordHash), true);
  assert.equal(await verifyPassword('a-different-password', passwordHash), false);
});
