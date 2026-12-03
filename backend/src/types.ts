import type { Request } from 'express';

export type UserRole = 'CUSTOMER' | 'SELLER' | 'ADMIN';

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
