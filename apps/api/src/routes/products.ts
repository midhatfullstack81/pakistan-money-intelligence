import { Router } from 'express';
import { z } from 'zod';
import { fetchProducts } from '../services/products';

export const productsRouter = Router();

const querySchema = z.object({
  compliance: z.enum(['islamic', 'conventional']).optional(),
  q: z.string().trim().max(50).optional()
});

productsRouter.get('/products', async (req, res) => {
  const parsed = querySchema.safeParse(req.query);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid query parameters',
        issues: parsed.error.issues
      }
    });
    return;
  }

  res.json({ data: await fetchProducts(parsed.data) });
});