import { Router } from 'express';
import { calculateRateChangeImpact } from '@pmi/calculator';
import type { RateChange } from '@pmi/shared';
import { recentChangesSchema } from '@pmi/validation';
import { pool } from '../db/pool';

export const changesRouter = Router();

// Holdings live on the device; the app sends them so the effect can be calculated.
changesRouter.post('/changes/recent', async (req, res) => {
  const parsed = recentChangesSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request',
        issues: parsed.error.issues
      }
    });
    return;
  }

  const { days, holdings, taxRate } = parsed.data;

  const result = await pool.query(
    `
    select
      c.id,
      c.product_id,
      p.name as product_name,
      p.compliance,
      v.name as provider_name,
      v.provider_type,
      c.old_rate::float8 as old_rate,
      c.new_rate::float8 as new_rate,
      c.effective_from::text as effective_from,
      c.detected_at
    from rate_changes c
    join financial_products p on p.id = c.product_id
    join providers v on v.id = p.provider_id
    where c.detected_at >= now() - make_interval(days => $1::int)
    order by c.detected_at desc
    `,
    [days]
  );

  const amountByProduct = new Map<string, number>();
  for (const holding of holdings) {
    amountByProduct.set(
      holding.productId,
      (amountByProduct.get(holding.productId) ?? 0) + holding.amount
    );
  }

  const data = result.rows.map((row): RateChange => {
    const amount = amountByProduct.get(row.product_id);
    let portfolioImpact: RateChange['portfolioImpact'] = null;

    if (amount !== undefined) {
      const impact = calculateRateChangeImpact(amount, row.old_rate, row.new_rate, taxRate);
      portfolioImpact = { amount, ...impact };
    }

    return {
      id: row.id,
      productId: row.product_id,
      productName: row.product_name,
      providerName: row.provider_name,
      providerType: row.provider_type,
      compliance: row.compliance,
      oldRate: row.old_rate,
      newRate: row.new_rate,
      effectiveFrom: row.effective_from,
      detectedAt: new Date(row.detected_at).toISOString(),
      portfolioImpact
    };
  });

  res.json({ data, isEstimate: true });
});