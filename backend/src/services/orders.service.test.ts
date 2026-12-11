import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createOrder,
  createOrders,
  OrderConflictError,
  type OrderDatabase,
  type OrderTransactionClient,
} from './orders.service.js';

const customerId = 'c209e4fb-faa6-4f3e-b846-793631d43640';
const sellerId = '11c7fd55-b5e0-4b9e-88ad-2d758a94b226';
const firstOfferId = '450da09b-a2f0-4465-80f3-56f012423a20';
const secondOfferId = '310937ec-c770-4fdc-9f62-3ebdba4fb7d2';

function createDatabase(options?: {
  quantity?: number;
  fulfillmentMethods?: string[];
  throwOnOrderItem?: boolean;
}) {
  const statements: Array<{ sql: string; values: unknown[] }> = [];
  let released = false;
  const client: OrderTransactionClient = {
    async query(sql, values = []) {
      statements.push({ sql, values });
      if (sql.includes('SELECT o.*, s.status AS seller_status')) {
        const id = values[0] === secondOfferId ? secondOfferId : firstOfferId;
        return {
          rows: [{
            id,
            seller_id: sellerId,
            quantity: options?.quantity ?? 5,
            status: 'ACTIVE',
            fulfillment_methods: options?.fulfillmentMethods ?? ['PICKUP', 'DELIVERY'],
            starts_at: new Date(Date.now() - 60_000),
            expires_at: new Date(Date.now() + 60_000),
            discounted_price: id === firstOfferId ? '5.55' : '8.88',
            seller_status: 'APPROVED',
          }],
          rowCount: 1,
        };
      }
      if (sql.includes('INSERT INTO orders')) {
        return { rows: [{ id: 'b6f40230-992e-45bd-a2f0-739fae337360', status: 'PENDING' }], rowCount: 1 };
      }
      if (options?.throwOnOrderItem && sql.includes('INSERT INTO order_items')) {
        throw new Error('simulated order-item insert failure');
      }
      return { rows: [], rowCount: 1 };
    },
    release() {
      released = true;
    },
  };
  const database: OrderDatabase = { connect: async () => client };
  return { database, statements, wasReleased: () => released };
}

test('createOrder commits stock, order, items, and initial status in one transaction', async () => {
  const fake = createDatabase();
  const order = await createOrder(fake.database, customerId, {
    fulfillmentMethod: 'PICKUP',
    items: [
      { offerId: firstOfferId, quantity: 2 },
      { offerId: secondOfferId, quantity: 1 },
    ],
  });

  assert.equal(order['status'], 'PENDING');
  assert.ok(fake.statements.some(({ sql }) => sql === 'BEGIN'));
  assert.ok(fake.statements.some(({ sql }) => sql === 'COMMIT'));
  assert.equal(fake.statements.filter(({ sql }) => sql.includes('UPDATE offers')).length, 2);
  assert.equal(fake.statements.filter(({ sql }) => sql.includes('INSERT INTO order_items')).length, 2);
  assert.ok(fake.statements.some(({ sql, values }) =>
    sql.includes('INSERT INTO orders') && values[0] === customerId && values[4] === '19.98',
  ));
  assert.ok(fake.statements.some(({ sql }) => sql.includes('INSERT INTO order_status_history')));
  assert.equal(fake.statements.some(({ sql }) => sql === 'ROLLBACK'), false);
  assert.equal(fake.wasReleased(), true);
});

test('createOrder rolls back and releases the client when stock is insufficient', async () => {
  const fake = createDatabase({ quantity: 1 });

  await assert.rejects(
    createOrder(fake.database, customerId, {
      fulfillmentMethod: 'PICKUP',
      items: [{ offerId: firstOfferId, quantity: 2 }],
    }),
    (error: unknown) =>
      error instanceof OrderConflictError && error.message === 'Insufficient stock',
  );

  assert.ok(fake.statements.some(({ sql }) => sql === 'ROLLBACK'));
  assert.equal(fake.statements.some(({ sql }) => sql.includes('INSERT INTO orders')), false);
  assert.equal(fake.wasReleased(), true);
});

test('createOrder rolls back and preserves unexpected database errors', async () => {
  const fake = createDatabase({ throwOnOrderItem: true });

  await assert.rejects(
    createOrder(fake.database, customerId, {
      fulfillmentMethod: 'PICKUP',
      items: [{ offerId: firstOfferId, quantity: 1 }],
    }),
    /simulated order-item insert failure/,
  );

  assert.ok(fake.statements.some(({ sql }) => sql === 'ROLLBACK'));
  assert.equal(fake.statements.some(({ sql }) => sql === 'COMMIT'), false);
  assert.equal(fake.wasReleased(), true);
});

test('createOrders saves one order per seller inside a single transaction', async () => {
  const fake = createDatabase();
  const orders = await createOrders(fake.database, customerId, [
    { fulfillmentMethod: 'PICKUP', items: [{ offerId: firstOfferId, quantity: 1 }] },
    { fulfillmentMethod: 'DELIVERY', deliveryAddress: '10 Rue de Tunis', items: [{ offerId: secondOfferId, quantity: 2 }] },
  ]);

  assert.equal(orders.length, 2);
  assert.equal(fake.statements.filter(({ sql }) => sql === 'BEGIN').length, 1);
  assert.equal(fake.statements.filter(({ sql }) => sql === 'COMMIT').length, 1);
  assert.equal(fake.statements.filter(({ sql }) => sql.includes('INSERT INTO orders')).length, 2);
  assert.equal(fake.wasReleased(), true);
});

test('createOrders rolls back every order when one of them fails', async () => {
  const fake = createDatabase({ fulfillmentMethods: ['PICKUP'] });

  await assert.rejects(
    createOrders(fake.database, customerId, [
      { fulfillmentMethod: 'PICKUP', items: [{ offerId: firstOfferId, quantity: 1 }] },
      { fulfillmentMethod: 'DELIVERY', deliveryAddress: '10 Rue de Tunis', items: [{ offerId: secondOfferId, quantity: 1 }] },
    ]),
    (error: unknown) => error instanceof OrderConflictError,
  );

  assert.ok(fake.statements.some(({ sql }) => sql === 'ROLLBACK'));
  assert.equal(fake.statements.some(({ sql }) => sql === 'COMMIT'), false);
  assert.equal(fake.wasReleased(), true);
});
