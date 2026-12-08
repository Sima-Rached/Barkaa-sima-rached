import assert from 'node:assert/strict';
import test from 'node:test';
import { parseGeoFilters, parseMinimumDiscount, validateOfferPrice } from './offers.js';

test('offer discount accepts exactly 30 percent', () => {
  assert.equal(validateOfferPrice(100, 70), true);
});

test('offer discount rejects less than 30 percent', () => {
  assert.equal(validateOfferPrice(100, 75), false);
});

test('minimum discount accepts values from 0 to 100 and rejects invalid values', () => {
  assert.deepEqual(parseMinimumDiscount('50'), { value: 50, error: null });
  assert.deepEqual(parseMinimumDiscount(undefined), { value: null, error: null });
  assert.deepEqual(parseMinimumDiscount('101'), { value: null, error: 'Invalid minimum discount' });
  assert.deepEqual(parseMinimumDiscount('abc'), { value: null, error: 'Invalid minimum discount' });
});

test('geographic search defaults to a 25 km radius', () => {
  assert.deepEqual(parseGeoFilters('36.8', '10.18', undefined), {
    filters: { latitude: 36.8, longitude: 10.18, radiusKm: 25 },
    error: null,
  });
});

test('geographic search rejects incomplete or out-of-range coordinates', () => {
  assert.equal(parseGeoFilters('36.8', undefined, undefined).error, 'Latitude and longitude must be provided together');
  assert.equal(parseGeoFilters('91', '10.18', '25').error, 'Invalid geographic search parameters');
});
