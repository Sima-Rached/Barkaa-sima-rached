import { Router } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { jwtExpiresIn, jwtSecret } from '../config.js';
import { pool } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import type { AuthenticatedRequest, UserRole } from '../types.js';
import { hashPassword, verifyPassword } from './auth-password.js';
import {
  loginSchema,
  passwordChangeSchema,
  profileUpdateSchema,
  registerSchema,
} from './auth-policy.js';

export const authRouter = Router();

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
    const passwordHash = await hashPassword(password);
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

  if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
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

authRouter.patch('/me', authenticate, async (request: AuthenticatedRequest, response) => {
  const parsed = profileUpdateSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'Invalid profile data', details: parsed.error.issues });
    return;
  }
  if (!request.user) {
    response.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET email = $1, first_name = $2, last_name = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, email, first_name, last_name, role`,
      [parsed.data.email.toLowerCase(), parsed.data.firstName, parsed.data.lastName, request.user.id],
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
    };
    response.json({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      response.status(409).json({ error: 'Email already registered' });
      return;
    }
    console.error('Profile update failed:', error);
    response.status(500).json({ error: 'Profile update failed' });
  }
});

authRouter.put('/me/password', authenticate, async (request: AuthenticatedRequest, response) => {
  const parsed = passwordChangeSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({ error: 'Invalid password data', details: parsed.error.issues });
    return;
  }
  if (!request.user) {
    response.status(401).json({ error: 'Authentication required' });
    return;
  }

  const result = await pool.query(
    'SELECT password_hash FROM users WHERE id = $1',
    [request.user.id],
  );
  const currentHash = result.rows[0]?.['password_hash'];
  if (typeof currentHash !== 'string') {
    response.status(404).json({ error: 'User not found' });
    return;
  }
  if (!(await verifyPassword(parsed.data.currentPassword, currentHash))) {
    response.status(400).json({ error: 'Current password is incorrect' });
    return;
  }
  if (parsed.data.currentPassword === parsed.data.newPassword) {
    response.status(400).json({ error: 'New password must be different' });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await pool.query(
    'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
    [passwordHash, request.user.id],
  );
  response.json({ message: 'Password updated' });
});
