import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import type { AuthenticatedRequest } from '../types.js';

export const ordersRouter = Router();

export const createOrderSchema = z.object({
  fulfillmentMethod: z.enum(['DELIVERY', 'PICKUP']),
  deliveryAddress: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        offerId: z.string().uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
}).superRefine((order, context) => {
  if (order.fulfillmentMethod === 'DELIVERY' && !order.deliveryAddress) {
    context.addIssue({
      code: 'custom',
      message: 'A delivery address is required for delivery orders',
      path: ['deliveryAddress'],
    });
  }
});

class OrderConflictError extends Error {}

export function offerSupportsFulfillment(
  availableMethods: string[],
  requestedMethod: 'DELIVERY' | 'PICKUP',
) {
  return availableMethods.includes(requestedMethod);
}

ordersRouter.post(
  '/',
  authenticate,
  authorize('CUSTOMER'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = createOrderSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid order data', details: parsed.error.issues });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      let sellerId: string | undefined;
      let total = 0;
      const lines: Array<{
        offerId: string;
        quantity: number;
        unitPrice: number;
        lineTotal: number;
      }> = [];

      for (const item of parsed.data.items) {
        const offerResult = await client.query(
          `SELECT o.*, s.status AS seller_status
           FROM offers o
           JOIN sellers s ON s.id = o.seller_id
           WHERE o.id = $1
           FOR UPDATE OF o`,
          [item.offerId],
        );
        const offer = offerResult.rows[0] as
          | {
              id: string;
              seller_id: string;
              quantity: number;
              status: string;
              fulfillment_methods: string[];
              starts_at: Date;
              expires_at: Date;
              discounted_price: string;
              seller_status: string;
            }
          | undefined;

        if (
          !offer ||
          offer.status !== 'ACTIVE' ||
          offer.seller_status !== 'APPROVED' ||
          offer.starts_at > new Date() ||
          offer.expires_at <= new Date()
        ) {
          throw new OrderConflictError('Offer is unavailable');
        }
        if (!offerSupportsFulfillment(offer.fulfillment_methods, parsed.data.fulfillmentMethod)) {
          throw new OrderConflictError('Selected fulfillment method is unavailable for an offer');
        }
        if (offer.quantity < item.quantity) {
          throw new OrderConflictError('Insufficient stock');
        }
        if (sellerId && sellerId !== offer.seller_id) {
          throw new OrderConflictError('All items must belong to the same seller');
        }
        sellerId = offer.seller_id;

        const unitPrice = Number(offer.discounted_price);
        const lineTotal = unitPrice * item.quantity;
        total += lineTotal;
        lines.push({
          offerId: offer.id,
          quantity: item.quantity,
          unitPrice,
          lineTotal,
        });

        const decrement = await client.query(
          `UPDATE offers
           SET quantity = quantity - $1, updated_at = NOW()
           WHERE id = $2 AND quantity >= $1
           RETURNING id`,
          [item.quantity, offer.id],
        );
        if (decrement.rowCount === 0) {
          throw new OrderConflictError('Stock changed during checkout');
        }
      }

      if (!sellerId) {
        throw new OrderConflictError('No valid offer found');
      }

      const orderResult = await client.query(
        `INSERT INTO orders
         (customer_id, seller_id, fulfillment_method, delivery_address, total_amount)
         VALUES ($1,$2,$3,$4,$5)
         RETURNING *`,
        [
          request.user.id,
          sellerId,
          parsed.data.fulfillmentMethod,
          parsed.data.deliveryAddress ?? null,
          total.toFixed(2),
        ],
      );
      const order = orderResult.rows[0] as { id: string };

      for (const line of lines) {
        await client.query(
          `INSERT INTO order_items
           (order_id, offer_id, quantity, unit_price, line_total)
           VALUES ($1,$2,$3,$4,$5)`,
          [
            order.id,
            line.offerId,
            line.quantity,
            line.unitPrice.toFixed(2),
            line.lineTotal.toFixed(2),
          ],
        );
      }

      await client.query(
        `INSERT INTO order_status_history
         (order_id, from_status, to_status, changed_by)
         VALUES ($1, NULL, 'PENDING', $2)`,
        [order.id, request.user.id],
      );
      await client.query('COMMIT');
      client.release();
      response.status(201).json(orderResult.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      client.release();
      if (error instanceof OrderConflictError) {
        response.status(409).json({ error: error.message });
        return;
      }
      console.error('Order creation failed:', error);
      response.status(500).json({ error: 'Order creation failed' });
    }
  },
);

ordersRouter.get(
  '/mine',
  authenticate,
  authorize('CUSTOMER'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    const result = await pool.query(
      `SELECT o.*,
              COALESCE(
                json_agg(json_build_object(
                  'id', oi.id,
                  'offerId', oi.offer_id,
                  'offerTitle', offers.title,
                  'shopName', sellers.shop_name,
                  'quantity', oi.quantity,
                  'unitPrice', oi.unit_price,
                  'lineTotal', oi.line_total
                )) FILTER (WHERE oi.id IS NOT NULL),
                '[]'::json
              ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN offers ON offers.id = oi.offer_id
       LEFT JOIN sellers ON sellers.id = offers.seller_id
       WHERE o.customer_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [request.user.id],
    );
    response.json({ items: result.rows });
  },
);

const statusSchema = z.object({
  status: z.enum([
    'CONFIRMED',
    'PREPARING',
    'READY_FOR_PICKUP',
    'OUT_FOR_DELIVERY',
    'COMPLETED',
    'CANCELLED',
  ]),
});

ordersRouter.patch(
  '/:id/status',
  authenticate,
  authorize('CUSTOMER', 'SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = statusSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid order status' });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const orderResult = await pool.query(
      `SELECT o.*, s.user_id AS seller_user_id
       FROM orders o
       JOIN sellers s ON s.id = o.seller_id
       WHERE o.id = $1`,
      [request.params['id']],
    );
    const order = orderResult.rows[0] as
      | {
          id: string;
          customer_id: string;
          seller_user_id: string;
          status: string;
          fulfillment_method: string;
        }
      | undefined;
    if (!order) {
      response.status(404).json({ error: 'Order not found' });
      return;
    }

    const isOwner =
      (request.user.role === 'CUSTOMER' && order.customer_id === request.user.id) ||
      (request.user.role === 'SELLER' && order.seller_user_id === request.user.id);
    if (request.user.role !== 'ADMIN' && !isOwner) {
      response.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    if (
      request.user.role === 'CUSTOMER' &&
      (order.status !== 'PENDING' || parsed.data.status !== 'CANCELLED')
    ) {
      response.status(409).json({ error: 'Customer cancellation is allowed only while pending' });
      return;
    }
    const allowedTransition =
      (request.user.role === 'SELLER' &&
        ((order.status === 'PENDING' && parsed.data.status === 'CONFIRMED') ||
          (order.status === 'CONFIRMED' && parsed.data.status === 'PREPARING') ||
          (order.status === 'PREPARING' &&
            ((order.fulfillment_method === 'PICKUP' &&
              parsed.data.status === 'READY_FOR_PICKUP') ||
              (order.fulfillment_method === 'DELIVERY' &&
                parsed.data.status === 'OUT_FOR_DELIVERY'))) ||
          ((order.status === 'READY_FOR_PICKUP' ||
            order.status === 'OUT_FOR_DELIVERY') &&
            parsed.data.status === 'COMPLETED'))) ||
      (request.user.role === 'ADMIN' &&
        parsed.data.status === 'CANCELLED');
    if (!allowedTransition) {
      response.status(409).json({ error: 'Invalid order status transition' });
      return;
    }
    if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
      response.status(409).json({ error: 'A completed or cancelled order cannot change status' });
      return;
    }

    const updated = await pool.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [parsed.data.status, order.id],
    );
    await pool.query(
      `INSERT INTO order_status_history
       (order_id, from_status, to_status, changed_by)
       VALUES ($1,$2,$3,$4)`,
      [order.id, order.status, parsed.data.status, request.user.id],
    );
    response.json(updated.rows[0]);
  },
);
