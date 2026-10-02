import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'pakistan-money-intelligence-api',
    time: new Date().toISOString()
  });
});