import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import test from 'node:test';
import { createOrder } from './services/orders.service.js';

const databaseUrl = process.env['TEST_DATABASE_URL'];

test(
  'PostgreSQL order integration preserves stock and order transaction invariants',
  { skip: databaseUrl ? false : 'Set TEST_DATABASE_URL to run real PostgreSQL integration tests' },
  async () => {
    if (!databaseUrl) {
      return;
    }

    const databaseName = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));
    if (!/(^|[_-])test($|[_-])/i.test(databaseName)) {
      throw new Error('TEST_DATABASE_URL must target a database whose name contains a test segment');
    }

    const schema = `phase9_${process.pid}_${Date.now().toString(16)}`;
    const adminPool = new Pool({ connectionString: databaseUrl });
    let scopedPool: Pool | undefined;
    try {
      await adminPool.query(`CREATE SCHEMA "${schema}"`);
      scopedPool = new Pool({
        connectionString: databaseUrl,
        options: `-c search_path=${schema}`,
      });

      for (const migration of ['001_phase2.sql', '002_phase3.sql', '003_phase6.sql']) {
        const sql = await readFile(new URL(`../migrations/${migration}`, import.meta.url), 'utf8');
        await scopedPool.query(sql);
      }

      const customer = await scopedPool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, role)
         VALUES ('phase9-customer@example.test', 'not-used', 'Test', 'Customer', 'CUSTOMER')
         RETURNING id`,
      );
      const sellerUser = await scopedPool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, role)
         VALUES ('phase9-seller@example.test', 'not-used', 'Test', 'Seller', 'SELLER')
         RETURNING id`,
      );
      const seller = await scopedPool.query(
        `INSERT INTO sellers (user_id, shop_name, city, status)
         VALUES ($1, 'Phase 9 Shop', 'Tunis', 'APPROVED')
         RETURNING id`,
        [sellerUser.rows[0].id],
      );
      const category = await scopedPool.query(
        `INSERT INTO categories (name, slug) VALUES ('Phase 9', 'phase-9') RETURNING id`,
      );
      const offer = await scopedPool.query(
        `INSERT INTO offers
          (seller_id, category_id, title, original_price, discounted_price, quantity,
           starts_at, expires_at, fulfillment_methods)
         VALUES ($1, $2, 'Integration offer', 10, 6, 4,
                 NOW() - INTERVAL '1 hour', NOW() + INTERVAL '1 day', ARRAY['PICKUP'])
         RETURNING id`,
        [seller.rows[0].id, category.rows[0].id],
      );

      const createdOrder = await createOrder(scopedPool, customer.rows[0].id, {
        fulfillmentMethod: 'PICKUP',
        items: [{ offerId: offer.rows[0].id, quantity: 2 }],
      });
      const persistedOrder = await scopedPool.query(
        `SELECT total_amount, status FROM orders WHERE id = $1`,
        [createdOrder['id']],
      );
      const persistedItems = await scopedPool.query(
        `SELECT quantity, unit_price, line_total FROM order_items WHERE order_id = $1`,
        [createdOrder['id']],
      );
      const remainingStock = await scopedPool.query(
        `SELECT quantity FROM offers WHERE id = $1`,
        [offer.rows[0].id],
      );

      assert.equal(persistedOrder.rows[0].total_amount, '12.00');
      assert.equal(persistedOrder.rows[0].status, 'PENDING');
      assert.equal(persistedItems.rows[0].quantity, 2);
      assert.equal(persistedItems.rows[0].unit_price, '6.00');
      assert.equal(persistedItems.rows[0].line_total, '12.00');
      assert.equal(remainingStock.rows[0].quantity, 2);

      await assert.rejects(
        createOrder(scopedPool, customer.rows[0].id, {
          fulfillmentMethod: 'PICKUP',
          items: [{ offerId: offer.rows[0].id, quantity: 3 }],
        }),
        /Insufficient stock/,
      );
      const orderCount = await scopedPool.query('SELECT COUNT(*)::int AS count FROM orders');
      const stockAfterRollback = await scopedPool.query(
        `SELECT quantity FROM offers WHERE id = $1`,
        [offer.rows[0].id],
      );
      assert.equal(orderCount.rows[0].count, 1);
      assert.equal(stockAfterRollback.rows[0].quantity, 2);
    } finally {
      await scopedPool?.end();
      await adminPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      await adminPool.end();
    }
  },
);
