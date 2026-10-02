import { Router } from 'express';
import { calculateProfit } from '@pmi/calculator';
import { profitCalculationSchema } from '@pmi/validation';

export const calculationsRouter = Router();

calculationsRouter.post('/calculations/profit', (req, res) => {
  const parsed = profitCalculationSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid calculation input',
        issues: parsed.error.issues
      }
    });
    return;
  }

  res.json({ data: calculateProfit(parsed.data), isEstimate: true });
});