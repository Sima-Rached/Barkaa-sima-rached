import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const categoriesRouter = Router();

const categorySchema = z.object({
  name: z.string().trim().min(1).max(100),
});

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

categoriesRouter.get('/', async (request, response) => {
  const page = Math.max(1, Number(request.query['page'] ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(request.query['limit'] ?? 20) || 20));
  const offset = (page - 1) * limit;

  const [items, count] = await Promise.all([
    pool.query(
      `SELECT id, name, slug, created_at
       FROM categories
       ORDER BY name
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    ),
    pool.query('SELECT COUNT(*)::int AS count FROM categories'),
  ]);

  response.json({
    items: items.rows,
    pagination: {
      page,
      limit,
      total: count.rows[0].count as number,
    },
  });
});

categoriesRouter.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  async (request, response) => {
    const parsed = categorySchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid category data' });
      return;
    }

    try {
      const result = await pool.query(
        `INSERT INTO categories (name, slug)
         VALUES ($1, $2)
         RETURNING id, name, slug, created_at`,
        [parsed.data.name, slugify(parsed.data.name)],
      );
      response.status(201).json(result.rows[0]);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        response.status(409).json({ error: 'Category already exists' });
        return;
      }
      console.error('Category creation failed:', error);
      response.status(500).json({ error: 'Category creation failed' });
    }
  },
);

categoriesRouter.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  async (request, response) => {
    const parsed = categorySchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: 'Invalid category data' });
      return;
    }

    try {
      const result = await pool.query(
        `UPDATE categories
         SET name = $1, slug = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING id, name, slug, created_at, updated_at`,
        [parsed.data.name, slugify(parsed.data.name), request.params['id']],
      );
      if (result.rowCount === 0) {
        response.status(404).json({ error: 'Category not found' });
        return;
      }
      response.json(result.rows[0]);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === '23505'
      ) {
        response.status(409).json({ error: 'Category already exists' });
        return;
      }
      console.error('Category update failed:', error);
      response.status(500).json({ error: 'Category update failed' });
    }
  },
);

categoriesRouter.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  async (request, response) => {
    let result;
    try {
      result = await pool.query('DELETE FROM categories WHERE id = $1', [request.params['id']]);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23503') {
        response.status(409).json({ error: 'Category is used by offers and cannot be deleted' });
        return;
      }
      throw error;
    }
    if (result.rowCount === 0) {
      response.status(404).json({ error: 'Category not found' });
      return;
    }
    response.status(204).send();
  },
);
