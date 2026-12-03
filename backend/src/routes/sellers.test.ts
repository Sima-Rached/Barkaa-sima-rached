import assert from 'node:assert/strict';
import test from 'node:test';
import { sellerRequestSchema } from './sellers.js';

test('seller location coordinates must be supplied as a pair', () => {
  assert.equal(
    sellerRequestSchema.safeParse({ shopName: 'Boulangerie', latitude: 36.8 }).success,
    false,
  );
  assert.equal(
    sellerRequestSchema.safeParse({
      shopName: 'Boulangerie',
      latitude: 36.8,
      longitude: 10.18,
    }).success,
    true,
  );
});

test('seller requests can fall back to city without coordinates', () => {
  assert.equal(
    sellerRequestSchema.safeParse({ shopName: 'Boulangerie', city: 'Tunis' }).success,
    true,
  );
});
