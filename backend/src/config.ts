export const jwtSecret =
  process.env['JWT_SECRET'] ?? 'local-development-secret-change-before-production';

export const jwtExpiresIn = process.env['JWT_EXPIRES_IN'] ?? '1h';
