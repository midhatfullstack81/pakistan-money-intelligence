import { Router } from 'express';
import { pool } from '../db/pool';

export const catalogRouter = Router();

catalogRouter.get('/products', async (_req, res) => {
  const result = await pool.query(`
    select
      p.id,
      p.name,
      p.category,
      p.compliance,
      v.name as provider_name,
      v.provider_type
    from financial_products p
    join providers v on v.id = p.provider_id
    where p.is_active
    order by v.name, p.name
  `);
  res.json({ data: result.rows });
});

// Newest currently-valid rate for each product, with its source and freshness.
catalogRouter.get('/rates/latest', async (_req, res) => {
  const result = await pool.query(`
    select distinct on (r.product_id)
      r.id,
      r.product_id,
      p.name as product_name,
      p.category,
      p.compliance,
      v.name as provider_name,
      v.provider_type,
      r.rate::float8 as rate,
      r.rate_type,
      r.payout_frequency,
      r.tenor_months,
      r.minimum_balance::float8 as minimum_balance,
      r.maximum_balance::float8 as maximum_balance,
      r.effective_from::text as effective_from,
      r.published_at::text as published_at,
      r.verification_status,
      r.fetched_at,
      r.verified_at,
      s.source_url,
      s.document_reference
    from product_rates r
    join financial_products p on p.id = r.product_id
    join providers v on v.id = p.provider_id
    left join rate_sources s on s.id = r.source_id
    where p.is_active
      and r.effective_from <= current_date
      and (r.effective_to is null or r.effective_to >= current_date)
    order by r.product_id, r.effective_from desc, r.created_at desc
  `);
  res.json({ data: result.rows });
});

catalogRouter.get('/fuel/latest', (_req, res) => {
  res.json({ data: null });
});