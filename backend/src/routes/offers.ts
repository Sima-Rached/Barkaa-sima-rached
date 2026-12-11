import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';
import type { AuthenticatedRequest } from '../types.js';

export const offersRouter = Router();

const offerSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000).optional(),
  originalPrice: z.number().positive(),
  discountedPrice: z.number().positive(),
  quantity: z.number().int().min(0),
  startsAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
  fulfillmentMethods: z
    .array(z.enum(['DELIVERY', 'PICKUP']))
    .min(1)
    .optional()
    .default(['PICKUP']),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional().default('ACTIVE'),
});

export function validateOfferPrice(
  originalPrice: number,
  discountedPrice: number,
) {
  return discountedPrice <= originalPrice * 0.7;
}

export function parseMinimumDiscount(value: unknown) {
  if (value === undefined || value === '') {
    return { value: null, error: null } as const;
  }
  if (typeof value !== 'string' || value.trim() === '') {
    return { value: null, error: 'Invalid minimum discount' } as const;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 100
    ? { value: parsed, error: null } as const
    : { value: null, error: 'Invalid minimum discount' } as const;
}

export interface OfferGeoFilters {
  latitude: number;
  longitude: number;
  radiusKm: number;
}

/** Rayon de « Autour de moi » : distance de marche ou court trajet. */
export const DEFAULT_RADIUS_KM = 5;

export function parseGeoFilters(latitude: unknown, longitude: unknown, radiusKm: unknown) {
  const hasLatitude = latitude !== undefined;
  const hasLongitude = longitude !== undefined;
  const hasRadius = radiusKm !== undefined;

  if (!hasLatitude && !hasLongitude && !hasRadius) {
    return { filters: null, error: null } as const;
  }
  if (!hasLatitude || !hasLongitude || typeof latitude !== 'string' || typeof longitude !== 'string') {
    return { filters: null, error: 'Latitude and longitude must be provided together' } as const;
  }
  if (!latitude.trim() || !longitude.trim() || (typeof radiusKm === 'string' && !radiusKm.trim())) {
    return { filters: null, error: 'Invalid geographic search parameters' } as const;
  }
  if (radiusKm !== undefined && typeof radiusKm !== 'string') {
    return { filters: null, error: 'Invalid geographic search parameters' } as const;
  }

  const parsed = z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    radiusKm: z.number().min(1).max(100),
  }).safeParse({
    latitude: Number(latitude),
    longitude: Number(longitude),
    radiusKm: radiusKm === undefined || typeof radiusKm !== 'string' ? DEFAULT_RADIUS_KM : Number(radiusKm),
  });

  return parsed.success
    ? { filters: parsed.data satisfies OfferGeoFilters, error: null } as const
    : { filters: null, error: 'Invalid geographic search parameters' } as const;
}

const grandTunisBounds = {
  minLatitude: 36.5,
  maxLatitude: 37.1,
  minLongitude: 9.5,
  maxLongitude: 10.5,
};

offersRouter.get('/', async (request, response) => {
  const page = Math.max(1, Number(request.query['page'] ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(request.query['limit'] ?? 20) || 20));
  const search = String(request.query['search'] ?? '').trim();
  const categoryId = String(request.query['categoryId'] ?? '').trim();
  const city = String(request.query['city'] ?? '').trim();
  const region = String(request.query['region'] ?? '').trim();
  const maxPrice = Number(request.query['maxPrice']);
  const minDiscountFilter = parseMinimumDiscount(request.query['minDiscount']);
  const geo = parseGeoFilters(
    request.query['latitude'],
    request.query['longitude'],
    request.query['radiusKm'],
  );
  if (geo.error) {
    response.status(400).json({ error: geo.error });
    return;
  }
  if (minDiscountFilter.error) {
    response.status(400).json({ error: minDiscountFilter.error });
    return;
  }
  if (region && region !== 'grand-tunis') {
    response.status(400).json({ error: 'Unsupported geographic region' });
    return;
  }
  const where = [
    `o.status = 'ACTIVE'`,
    `o.quantity > 0`,
    `o.starts_at <= NOW()`,
    `o.expires_at > NOW()`,
  ];
  const values: unknown[] = [];

  const addValue = (value: unknown) => {
    values.push(value);
    return `$${values.length}`;
  };

  if (search) {
    where.push(`(o.title ILIKE ${addValue(`%${search}%`)} OR o.description ILIKE ${addValue(`%${search}%`)})`);
  }
  if (categoryId) {
    where.push(`o.category_id = ${addValue(categoryId)}::uuid`);
  }
  if (city) {
    where.push(`s.city ILIKE ${addValue(city)}`);
  }
  if (Number.isFinite(maxPrice) && maxPrice >= 0) {
    where.push(`o.discounted_price <= ${addValue(maxPrice)}::numeric`);
  }
  if (minDiscountFilter.value !== null) {
    where.push(
      `o.original_price > 0 AND
       ((o.original_price - o.discounted_price) * 100 / NULLIF(o.original_price, 0)) >= ${addValue(minDiscountFilter.value)}::numeric`,
    );
  }
  if (region === 'grand-tunis') {
    where.push(
      `(s.latitude BETWEEN ${grandTunisBounds.minLatitude} AND ${grandTunisBounds.maxLatitude}
        AND s.longitude BETWEEN ${grandTunisBounds.minLongitude} AND ${grandTunisBounds.maxLongitude})`,
    );
  }
  let distanceSql: string | null = null;
  if (geo.filters) {
    const latitude = addValue(geo.filters.latitude);
    const longitude = addValue(geo.filters.longitude);
    const radiusKm = addValue(geo.filters.radiusKm);
    distanceSql = `6371 * ACOS(GREATEST(-1, LEAST(1,
         SIN(RADIANS(s.latitude)) * SIN(RADIANS(${latitude})) +
         COS(RADIANS(s.latitude)) * COS(RADIANS(${latitude})) *
         COS(RADIANS(s.longitude - ${longitude}))
       )))`;
    where.push(
      `s.latitude IS NOT NULL AND s.longitude IS NOT NULL AND ${distanceSql} <= ${radiusKm}`,
    );
  }

  const offset = (page - 1) * limit;
  const countParams = [...values];
  const countQuery = `
    SELECT COUNT(*)::int AS count
    FROM offers o
    JOIN sellers s ON s.id = o.seller_id
    WHERE ${where.join(' AND ')}`;
  const countResult = await pool.query(countQuery, countParams);

  const limitParam = addValue(limit);
  const offsetParam = addValue(offset);
  const itemsResult = await pool.query(
    `SELECT o.*, c.name AS category_name, s.shop_name, s.city,
            ROUND(s.latitude::numeric, 2) AS latitude,
            ROUND(s.longitude::numeric, 2) AS longitude
            ${distanceSql ? `, ROUND((${distanceSql})::numeric, 1) AS distance_km` : ''}
     FROM offers o
     JOIN categories c ON c.id = o.category_id
     JOIN sellers s ON s.id = o.seller_id
     WHERE ${where.join(' AND ')}
     ORDER BY ${distanceSql ? `${distanceSql} ASC, ` : ''}o.expires_at ASC, o.discounted_price ASC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    values,
  );

  response.json({
    items: itemsResult.rows,
    pagination: {
      page,
      limit,
      total: countResult.rows[0].count as number,
    },
  });
});

offersRouter.get(
  '/mine',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    const result = await pool.query(
      `SELECT o.*, c.name AS category_name, s.shop_name, s.city
       FROM offers o
       JOIN categories c ON c.id = o.category_id
       JOIN sellers s ON s.id = o.seller_id
       WHERE s.user_id = $1 OR $2 = 'ADMIN'
       ORDER BY o.created_at DESC`,
      [request.user.id, request.user.role],
    );
    response.json({ items: result.rows });
  },
);

offersRouter.get('/:id', async (request, response) => {
  const result = await pool.query(
    `SELECT o.*, c.name AS category_name, s.shop_name, s.city,
            COALESCE(
              (SELECT json_agg(json_build_object('id', oi.id, 'url', oi.url, 'altText', oi.alt_text)
               ORDER BY oi.sort_order)
               FROM offer_images oi WHERE oi.offer_id = o.id),
              '[]'::json
            ) AS images
     FROM offers o
     JOIN categories c ON c.id = o.category_id
     JOIN sellers s ON s.id = o.seller_id
     WHERE o.id = $1`,
    [request.params['id']],
  );
  if (result.rowCount === 0) {
    response.status(404).json({ error: 'Offer not found' });
    return;
  }
  response.json(result.rows[0]);
});

offersRouter.post(
  '/',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = offerSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid offer data', details: parsed.error.issues });
      return;
    }
    const data = parsed.data;
    if (!validateOfferPrice(data.originalPrice, data.discountedPrice)) {
      response.status(400).json({ error: 'The discount must be at least 30%' });
      return;
    }
    if (new Date(data.expiresAt) <= new Date(data.startsAt)) {
      response.status(400).json({ error: 'Expiration must be after the start date' });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const seller = await pool.query(
      `SELECT id FROM sellers WHERE user_id = $1 AND status = 'APPROVED'`,
      [request.user.id],
    );
    if (seller.rowCount === 0) {
      response.status(403).json({ error: 'An approved seller profile is required' });
      return;
    }

    const category = await pool.query('SELECT id FROM categories WHERE id = $1', [data.categoryId]);
    if (category.rowCount === 0) {
      response.status(404).json({ error: 'Category not found' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO offers
       (seller_id, category_id, title, description, original_price, discounted_price,
        quantity, starts_at, expires_at, fulfillment_methods, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        seller.rows[0].id,
        data.categoryId,
        data.title,
        data.description ?? null,
        data.originalPrice,
        data.discountedPrice,
        data.quantity,
        data.startsAt,
        data.expiresAt,
        data.fulfillmentMethods,
        data.status,
      ],
    );
    response.status(201).json(result.rows[0]);
  },
);

offersRouter.put(
  '/:id',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    const parsed = offerSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid offer data', details: parsed.error.issues });
      return;
    }
    const data = parsed.data;
    if (!validateOfferPrice(data.originalPrice, data.discountedPrice)) {
      response.status(400).json({ error: 'The discount must be at least 30%' });
      return;
    }
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }

    const owner = await pool.query(
      `SELECT o.id
       FROM offers o JOIN sellers s ON s.id = o.seller_id
       WHERE o.id = $1 AND (s.user_id = $2 OR $3 = 'ADMIN')`,
      [request.params['id'], request.user.id, request.user.role],
    );
    if (owner.rowCount === 0) {
      response.status(404).json({ error: 'Offer not found or access denied' });
      return;
    }

    const result = await pool.query(
      `UPDATE offers SET
       category_id=$1, title=$2, description=$3, original_price=$4,
       discounted_price=$5, quantity=$6, starts_at=$7, expires_at=$8,
       fulfillment_methods=$9, status=$10, updated_at=NOW()
       WHERE id=$11
       RETURNING *`,
      [
        data.categoryId,
        data.title,
        data.description ?? null,
        data.originalPrice,
        data.discountedPrice,
        data.quantity,
        data.startsAt,
        data.expiresAt,
        data.fulfillmentMethods,
        data.status,
        request.params['id'],
      ],
    );
    response.json(result.rows[0]);
  },
);

offersRouter.delete(
  '/:id',
  authenticate,
  authorize('SELLER', 'ADMIN'),
  async (request: AuthenticatedRequest, response) => {
    if (!request.user) {
      response.status(401).json({ error: 'Authentication required' });
      return;
    }
    let result;
    try {
      result = await pool.query(
        `DELETE FROM offers o
         USING sellers s
         WHERE o.seller_id = s.id
           AND o.id = $1
           AND (s.user_id = $2 OR $3 = 'ADMIN')
         RETURNING o.id`,
        [request.params['id'], request.user.id, request.user.role],
      );
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23503') {
        response.status(409).json({ error: 'Offer has orders and cannot be deleted; set it INACTIVE instead' });
        return;
      }
      throw error;
    }
    if (result.rowCount === 0) {
      response.status(404).json({ error: 'Offer not found or access denied' });
      return;
    }
    response.status(204).send();
  },
);
