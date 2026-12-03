import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import type { AuthenticatedRequest } from '../types.js';

export const sellersRouter = Router();

export const sellerRequestSchema = z.object({
  shopName: z.string().trim().min(1).max(150),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
}).superRefine((seller, context) => {
  if ((seller.latitude === undefined) !== (seller.longitude === undefined)) {
    context.addIssue({
      code: 'custom',
      message: 'Latitude and longitude must be provided together',
      path: ['latitude'],
    });
  }
});

sellersRouter.post(
  '/request',
  authenticate,
  async (request: AuthenticatedRequest, response) => {
    const parsed = sellerRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: 'Invalid seller data',
        details: parsed.error.issues,
      });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    try {
      const result = await pool.query(
        `INSERT INTO sellers
          (user_id, shop_name, phone, address, city, latitude, longitude)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO UPDATE SET
          shop_name = EXCLUDED.shop_name,
          phone = EXCLUDED.phone,
          address = EXCLUDED.address,
          city = EXCLUDED.city,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          status = 'PENDING',
          updated_at = NOW()
         RETURNING id, user_id, shop_name, phone, address, city, latitude, longitude, status`,
        [
          request.user.id,
          parsed.data.shopName,
          parsed.data.phone ?? null,
          parsed.data.address ?? null,
          parsed.data.city ?? null,
          parsed.data.latitude ?? null,
          parsed.data.longitude ?? null,
        ],
      );
      response.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Seller request failed:', error);
      response.status(500).json({ error: 'Seller request failed' });
    }
  },
);

const sellerStatusSchema = z.object({
  status: z.enum(['APPROVED', 'SUSPENDED']),
});

sellersRouter.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  async (request, response) => {
    const parsed = sellerStatusSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid seller status' });
      return;
    }

    const seller = await pool.query(
      `UPDATE sellers
       SET status = $1, updated_at = NOW()
       WHERE id = $2 AND ($1 <> 'APPROVED' OR NULLIF(BTRIM(city), '') IS NOT NULL)
       RETURNING id, user_id, shop_name, city, status`,
      [parsed.data.status, request.params['id']],
    );
    if (seller.rowCount === 0) {
      const existing = await pool.query('SELECT id FROM sellers WHERE id = $1', [request.params['id']]);
      if (existing.rowCount === 0) {
        response.status(404).json({ error: 'Seller not found' });
        return;
      }
      response.status(409).json({ error: 'A city is required before approving a seller' });
      return;
    }
    response.json(seller.rows[0]);
  },
);
