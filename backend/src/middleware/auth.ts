import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../config.js';
import type { AuthenticatedRequest, UserRole } from '../types.js';

export function authenticate(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
) {
  const authorization = request.header('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    response.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const payload = jwt.verify(authorization.slice(7), jwtSecret);
    if (
      typeof payload !== 'object' ||
      typeof payload['sub'] !== 'string' ||
      !['CUSTOMER', 'SELLER', 'ADMIN'].includes(String(payload['role']))
    ) {
      response.status(401).json({ error: 'Invalid authentication token' });
      return;
    }

    request.user = {
      id: payload['sub'],
      role: payload['role'] as UserRole,
    };
    next();
  } catch {
    response.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (request: AuthenticatedRequest, response: Response, next: NextFunction) => {
    if (!request.user || !allowedRoles.includes(request.user.role)) {
      response.status(403).json({ error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}
