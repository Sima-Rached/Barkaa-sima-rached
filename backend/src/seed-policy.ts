export function resolveSeedPassword(
  allowDemoSeed: string | undefined,
  environment: string | undefined,
  password: string | undefined,
) {
  if (environment === 'production') {
    throw new Error('Demo seed cannot run with NODE_ENV=production');
  }
  if (allowDemoSeed !== 'true') {
    throw new Error('Set ALLOW_DEMO_SEED=true to run the development-only seed');
  }
  if (!password || password.length < 12 || password.length > 72) {
    throw new Error('SEED_PASSWORD must contain between 12 and 72 characters');
  }
  return password;
}
