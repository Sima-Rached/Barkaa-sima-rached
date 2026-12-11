import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import type { AuthenticatedRequest } from '../types.js';
import { createOrder, createOrders, OrderConflictError } from '../services/orders.service.js';
export { offerSupportsFulfillment } from '../services/orders.service.js';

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

    try {
      const order = await createOrder(pool, request.user.id, parsed.data);
      response.status(201).json(order);
    } catch (error) {
      if (error instanceof OrderConflictError) {
        response.status(409).json({ error: error.message });
        return;
      }
      console.error('Order creation failed:', error);
      response.status(500).json({ error: 'Order creation failed' });
    }
  },
);

/** Panier multi-commerçants : une sous-commande par commerçant, enregistrées ensemble. */
export const checkoutSchema = z.object({
  orders: z.array(createOrderSchema).min(1).max(20),
});

ordersRouter.post(
  '/checkout',
  authenticate,
  authorize('CUSTOMER'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = checkoutSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid order data', details: parsed.error.issues });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    try {
      const orders = await createOrders(pool, request.user.id, parsed.data.orders);
      response.status(201).json({ orders });
    } catch (error) {
      if (error instanceof OrderConflictError) {
        response.status(409).json({ error: error.message });
        return;
      }
      console.error('Checkout failed:', error);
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
