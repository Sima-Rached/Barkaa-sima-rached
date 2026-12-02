import express from 'express';
import { Pool } from 'pg';

const port = Number(process.env['PORT'] ?? 3000);
const pool = new Pool();
const app = express();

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

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`API listening on port ${port}`);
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
