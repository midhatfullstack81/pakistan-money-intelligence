import { Router } from 'express';
import { calculateProfit } from '@pmi/calculator';
import { compareInputSchema } from '@pmi/validation';
import { fetchProducts } from '../services/products';

export const compareRouter = Router();

compareRouter.post('/compare', async (req, res) => {
  const parsed = compareInputSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid comparison input',
        issues: parsed.error.issues
      }
    });
    return;
  }

  const { amount, taxRate, years, reinvest, compliance } = parsed.data;
  const products = await fetchProducts({ compliance });

  const items = products.flatMap((product) => {
    const rate = product.latestRate;
    if (!rate) return [];
    if (rate.minimumBalance !== null && amount < rate.minimumBalance) return [];
    if (rate.maximumBalance !== null && amount > rate.maximumBalance) return [];

    const result = calculateProfit({
      amount,
      annualRate: rate.rate,
      taxRate,
      years,
      reinvest
    });

    return [{ product, rate, summary: result.summary, monthlyEquivalent: result.monthlyEquivalent }];
  });

  items.sort((a, b) => b.summary.netProfit - a.summary.netProfit);

  res.json({ data: items, isEstimate: true, taxRateUsed: taxRate });
});