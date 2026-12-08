export function resolveJwtSecret(
  configuredSecret: string | undefined,
  environment: string | undefined,
) {
  if (environment === 'production' && (!configuredSecret || configuredSecret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production');
  }
  return configuredSecret ?? 'local-development-secret-change-before-production';
}

export const jwtSecret = resolveJwtSecret(process.env['JWT_SECRET'], process.env['NODE_ENV']);

export const jwtExpiresIn = process.env['JWT_EXPIRES_IN'] ?? '1h';
