import assert from 'node:assert/strict';
import test from 'node:test';
import { validateOfferPrice } from './offers.js';

test('offer discount accepts exactly 30 percent', () => {
  assert.equal(validateOfferPrice(100, 70), true);
});

test('offer discount rejects less than 30 percent', () => {
  assert.equal(validateOfferPrice(100, 75), false);
});
