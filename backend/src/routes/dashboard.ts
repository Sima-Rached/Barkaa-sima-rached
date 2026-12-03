import { Router } from 'express';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import type { AuthenticatedRequest } from '../types.js';

export const dashboardRouter = Router();

dashboardRouter.get(
  '/customer',
  authenticate,
  authorize('CUSTOMER'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const [stats, recentOrders] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS "totalOrders",
                COUNT(*) FILTER (WHERE status = 'PENDING')::int AS "pendingOrders",
                COALESCE(SUM(total_amount) FILTER (WHERE status <> 'CANCELLED'), 0)::numeric AS "totalOrdered"
         FROM orders
         WHERE customer_id = $1`,
        [request.user.id],
      ),
      pool.query(
        `SELECT id, status, fulfillment_method AS "fulfillmentMethod",
                total_amount AS "totalAmount", created_at AS "createdAt"
         FROM orders
         WHERE customer_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [request.user.id],
      ),
    ]);

    response.json({
      stats: stats.rows[0],
      recentOrders: recentOrders.rows,
    });
  },
);

dashboardRouter.get(
  '/seller',
  authenticate,
  authorize('SELLER'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const sellerResult = await pool.query(
      `SELECT id, shop_name AS "shopName", status
       FROM sellers
       WHERE user_id = $1`,
      [request.user.id],
    );
    const seller = sellerResult.rows[0] as
      | { id: string; shopName: string; status: string }
      | undefined;
    if (!seller || seller.status !== 'APPROVED') {
      response.status(403).json({ error: 'An approved seller profile is required' });
      return;
    }

    const [stats, offers, recentOrders] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS "totalOffers",
                COUNT(*) FILTER (
                  WHERE status = 'ACTIVE' AND quantity > 0 AND expires_at > NOW()
                )::int AS "activeOffers",
                COALESCE(SUM(quantity) FILTER (
                  WHERE status = 'ACTIVE' AND quantity > 0 AND expires_at > NOW()
                ), 0)::int AS "availableUnits"
         FROM offers
         WHERE seller_id = $1`,
        [seller.id],
      ),
      pool.query(
        `SELECT id, title, status, quantity, discounted_price AS "discountedPrice",
                expires_at AS "expiresAt"
         FROM offers
         WHERE seller_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [seller.id],
      ),
      pool.query(
        `SELECT id, status, fulfillment_method AS "fulfillmentMethod",
                total_amount AS "totalAmount", created_at AS "createdAt"
         FROM orders
         WHERE seller_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [seller.id],
      ),
    ]);
    const orderStats = await pool.query(
      `SELECT COUNT(*)::int AS "totalOrders",
              COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS "completedOrders",
              COALESCE(SUM(total_amount) FILTER (WHERE status = 'COMPLETED'), 0)::numeric AS revenue
       FROM orders
       WHERE seller_id = $1`,
      [seller.id],
    );

    response.json({
      shopName: seller.shopName,
      stats: { ...stats.rows[0], ...orderStats.rows[0] },
      offers: offers.rows,
      recentOrders: recentOrders.rows,
    });
  },
);

dashboardRouter.get(
  '/admin',
  authenticate,
  authorize('ADMIN'),
  async (_request, response) => {
    const [stats, pendingSellers, recentUsers] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS "totalUsers",
                COUNT(*) FILTER (WHERE role = 'CUSTOMER')::int AS customers,
                COUNT(*) FILTER (WHERE role = 'SELLER')::int AS sellers,
                COUNT(*) FILTER (WHERE role = 'ADMIN')::int AS admins,
                (SELECT COUNT(*)::int FROM sellers WHERE status = 'PENDING') AS "pendingSellers",
                (SELECT COUNT(*)::int FROM offers) AS "totalOffers",
                (SELECT COUNT(*)::int FROM orders) AS "totalOrders"
         FROM users`,
      ),
      pool.query(
        `SELECT id, shop_name AS "shopName", city, created_at AS "createdAt"
         FROM sellers
         WHERE status = 'PENDING'
         ORDER BY created_at ASC
         LIMIT 20`,
      ),
      pool.query(
        `SELECT id, first_name AS "firstName", last_name AS "lastName",
                role, created_at AS "createdAt"
         FROM users
         ORDER BY created_at DESC
         LIMIT 10`,
      ),
    ]);

    response.json({
      stats: stats.rows[0],
      pendingSellers: pendingSellers.rows,
      recentUsers: recentUsers.rows,
    });
  },
);
