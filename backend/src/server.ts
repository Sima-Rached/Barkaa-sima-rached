import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';
import { authRouter } from './routes/auth.js';
import { categoriesRouter } from './routes/categories.js';
import { sellersRouter } from './routes/sellers.js';
import { offersRouter } from './routes/offers.js';
import { ordersRouter } from './routes/orders.js';
import { dashboardRouter } from './routes/dashboard.js';
import { contactRouter } from './routes/contact.js';
import { openApiDocument } from './openapi.js';

const port = Number(process.env['PORT'] ?? 3000);
const host = process.env['HOST'] ?? '0.0.0.0';
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.get('/swagger.json', (_request, response) => {
  response.json(openApiDocument);
});

app.use(
  '/swagger',
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    customSiteTitle: 'Barkaa API — Swagger',
  }),
);

async function runMigrations() {
  const currentDirectory = dirname(fileURLToPath(import.meta.url));
  const migrationsDirectory = join(currentDirectory, '..', 'migrations');
  for (const migrationName of [
    '001_phase2.sql',
    '002_phase3.sql',
    '003_phase6.sql',
    '004_contact_messages.sql',
  ]) {
    const migration = await readFile(join(migrationsDirectory, migrationName), 'utf8');
    await pool.query(migration);
  }
}

app.get('/api/health', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
    response.json({
      status: 'ok',
      service: 'api',
      database: 'connected',
    });
  } catch (error) {
    console.error('Database health check failed:', error);
    response.status(503).json({
      status: 'error',
      service: 'api',
      database: 'unavailable',
    });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/sellers', sellersRouter);
app.use('/api/offers', offersRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/contact', contactRouter);

app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found' });
});

app.use(
  (
    error: unknown,
    _request: express.Request,
    _response: express.Response,
    next: express.NextFunction,
  ) => {
    if (error instanceof SyntaxError) {
      _response.status(400).json({ error: 'Invalid JSON payload' });
      return;
    }
    next(error);
  },
);

await runMigrations();

const server = app.listen(port, host, () => {
  console.log(`API listening on ${host}:${port}`);
});

const shutdown = () => {
  server.close(() => {
    void pool.end().then(
      () => process.exit(0),
      (error: unknown) => {
        console.error('Failed to close database pool:', error);
        process.exit(1);
      },
    );
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
