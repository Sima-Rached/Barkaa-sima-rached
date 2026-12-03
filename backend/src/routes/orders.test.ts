import assert from 'node:assert/strict';
import test from 'node:test';
import { createOrderSchema, offerSupportsFulfillment } from './orders.js';

const items = [{ offerId: '4c4a0cbf-c8ad-4b9e-90ec-7e64c836b63d', quantity: 1 }];

test('delivery orders require a delivery address', () => {
  assert.equal(
    createOrderSchema.safeParse({ fulfillmentMethod: 'DELIVERY', items }).success,
    false,
  );
  assert.equal(
    createOrderSchema.safeParse({
      fulfillmentMethod: 'DELIVERY',
      deliveryAddress: '10 Rue de Tunis',
      items,
    }).success,
    true,
  );
});

test('pickup orders do not require a delivery address', () => {
  assert.equal(createOrderSchema.safeParse({ fulfillmentMethod: 'PICKUP', items }).success, true);
});

test('orders can only use a fulfillment method supported by each offer', () => {
  assert.equal(offerSupportsFulfillment(['PICKUP'], 'PICKUP'), true);
  assert.equal(offerSupportsFulfillment(['PICKUP'], 'DELIVERY'), false);
});
