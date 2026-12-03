import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { jwtExpiresIn, jwtSecret } from '../config.js';
import { pool } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import type { AuthenticatedRequest, UserRole } from '../types.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  role: z.enum(['CUSTOMER', 'SELLER']).default('CUSTOMER'),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

authRouter.post('/register', async (request, response) => {
  const parsed = registerSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: 'Invalid registration data',
      details: parsed.error.issues,
    });
    return;
  }

  const { email, password, firstName, lastName, role } = parsed.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, role, created_at`,
      [email.toLowerCase(), passwordHash, firstName, lastName, role],
    );
    const user = result.rows[0] as {
      id: string;
      email: string;
      first_name: string;
      last_name: string;
      role: UserRole;
      created_at: Date;
    };

    response.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      response.status(409).json({ error: 'Email already registered' });
      return;
    }
    console.error('Registration failed:', error);
    response.status(500).json({ error: 'Registration failed' });
  }
});

authRouter.post('/login', async (request, response) => {
  const parsed = loginSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'Invalid login data' });
    return;
  }

  const result = await pool.query(
    `SELECT id, email, password_hash, first_name, last_name, role
     FROM users
     WHERE email = $1`,
    [parsed.data.email.toLowerCase()],
  );
  const user = result.rows[0] as
    | {
        id: string;
        email: string;
        password_hash: string;
        first_name: string;
        last_name: string;
        role: UserRole;
      }
    | undefined;

  if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
    response.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = jwt.sign(
    { role: user.role },
    jwtSecret,
    { subject: user.id, expiresIn: jwtExpiresIn } as SignOptions,
  );

  response.json({
    accessToken: token,
    tokenType: 'Bearer',
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
    },
  });
});

authRouter.get('/me', authenticate, async (request: AuthenticatedRequest, response) => {
  if (!request.user) {
    response.status(401).json({ error: 'Authentication required' });
    return;
  }

  const result = await pool.query(
    `SELECT id, email, first_name, last_name, role, created_at
     FROM users
     WHERE id = $1`,
    [request.user.id],
  );
  if (result.rowCount === 0) {
    response.status(404).json({ error: 'User not found' });
    return;
  }

  const user = result.rows[0] as {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: UserRole;
    created_at: Date;
  };
  response.json({
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
    createdAt: user.created_at,
  });
});
