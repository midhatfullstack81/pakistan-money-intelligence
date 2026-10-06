import { Router } from 'express';
import { calculatePortfolio } from '@pmi/calculator';
import type { PortfolioSummary, PortfolioSummaryItem } from '@pmi/shared';
import { portfolioSummarySchema } from '@pmi/validation';
import { fetchProducts } from '../services/products';

export const portfolioRouter = Router();

// Holdings are stored on the device. The app sends them here and gets
// estimates back, calculated at today's verified rates.
portfolioRouter.post('/portfolio/summary', async (req, res) => {
  const parsed = portfolioSummarySchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid portfolio input',
        issues: parsed.error.issues
      }
    });
    return;
  }

  const { holdings, taxRate } = parsed.data;
  const products = await fetchProducts({});
  const byId = new Map(products.map((product) => [product.id, product]));

  const unknown = holdings.find((holding) => !byId.has(holding.productId));
  if (unknown) {
    res.status(400).json({
      error: {
        code: 'UNKNOWN_PRODUCT',
        message: 'A holding refers to a product that no longer exists',
        holdingId: unknown.id
      }
    });
    return;
  }

  const calculation = calculatePortfolio(
    holdings.map((holding) => ({
      id: holding.id,
      amount: holding.amount,
      currentRate: byId.get(holding.productId)?.latestRate?.rate ?? null,
      savedRate: holding.savedRate
    })),
    taxRate
  );

  const items = holdings.flatMap((holding, index): PortfolioSummaryItem[] => {
    const result = calculation.items[index];
    const product = byId.get(holding.productId);
    if (!result || !product) return [];

    return [
      {
        ...result,
        productId: product.id,
        productName: product.name,
        providerName: product.providerName,
        compliance: product.compliance,
        amount: holding.amount,
        currentRate: product.latestRate?.rate ?? null,
        rateEffectiveFrom: product.latestRate?.effectiveFrom ?? null,
        sourceUrl: product.latestRate?.sourceUrl ?? null
      }
    ];
  });

  const summary: PortfolioSummary = { items, totals: calculation.totals };
  res.json({ data: summary, isEstimate: true });
});