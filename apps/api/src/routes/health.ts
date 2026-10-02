import { Router } from 'express';
import { pool } from '../db/pool';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'pakistan-money-intelligence-api',
    time: new Date().toISOString()
  });
});

healthRouter.get('/health/db', async (_req, res) => {
  try {
    await pool.query('select 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('Database health check failed:', err);
    res.status(503).json({ ok: false, database: 'unavailable' });
  }
});