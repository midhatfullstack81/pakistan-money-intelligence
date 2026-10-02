import { Router } from 'express';

export const catalogRouter = Router();

catalogRouter.get('/products', (_req, res) => {
  res.json({ data: [] });
});

catalogRouter.get('/rates/latest', (_req, res) => {
  res.json({ data: [] });
});

catalogRouter.get('/fuel/latest', (_req, res) => {
  res.json({ data: null });
});