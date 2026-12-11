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

const SELLER_COLUMNS = 'id, user_id, shop_name, phone, address, city, latitude, longitude, status';

/** Administration : tous les commerçants, filtrables par statut. */
sellersRouter.get('/', authenticate, authorize('ADMIN'), async (request, response) => {
  const status = request.query['status'];
  if (status !== undefined && !['PENDING', 'APPROVED', 'SUSPENDED'].includes(String(status))) {
    response.status(400).json({ error: 'Invalid seller status' });
    return;
  }
  const result = await pool.query(
    `SELECT s.id, s.user_id, s.shop_name, s.phone, s.address, s.city, s.latitude, s.longitude,
            s.status, s.created_at, u.email, u.first_name, u.last_name,
            (SELECT COUNT(*)::int FROM offers o WHERE o.seller_id = s.id) AS offer_count
     FROM sellers s
     JOIN users u ON u.id = s.user_id
     WHERE $1::text IS NULL OR s.status = $1
     ORDER BY CASE s.status WHEN 'PENDING' THEN 0 WHEN 'APPROVED' THEN 1 ELSE 2 END, s.created_at DESC`,
    [status === undefined ? null : String(status)],
  );
  response.json({ items: result.rows });
});

sellersRouter.get(
  '/me',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    const result = await pool.query(`SELECT ${SELLER_COLUMNS} FROM sellers WHERE user_id = $1`, [request.user.id]);
    if (result.rowCount === 0) {
      response.status(404).json({ error: 'Seller profile not found' });
      return;
    }
    response.json(result.rows[0]);
  },
);

/** Position de la boutique : sert à la carte et à la recherche « Autour de moi ». */
export const sellerLocationSchema = z.object({
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().min(1).max(100).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

sellersRouter.patch(
  '/me/location',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = sellerLocationSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid seller location', details: parsed.error.issues });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    // Contrairement à /request, ne repasse pas le vendeur en PENDING.
    const result = await pool.query(
      `UPDATE sellers
       SET latitude = $1, longitude = $2,
           address = COALESCE($3, address), city = COALESCE($4, city), updated_at = NOW()
       WHERE user_id = $5
       RETURNING ${SELLER_COLUMNS}`,
      [
        parsed.data.latitude,
        parsed.data.longitude,
        parsed.data.address ?? null,
        parsed.data.city ?? null,
        request.user.id,
      ],
    );
    if (result.rowCount === 0) {
      response.status(404).json({ error: 'Seller profile not found' });
      return;
    }
    response.json(result.rows[0]);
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
