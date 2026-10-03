import { Router } from 'express';
import { pool } from '../db/pool';

export const taxRulesRouter = Router();

// Only verified rules that are in force today are returned.
taxRulesRouter.get('/tax-rules', async (_req, res) => {
  const result = await pool.query(`
    select
      r.id,
      r.name,
      r.category,
      r.filer_status as "filerStatus",
      r.rate_percent::float8 as "ratePercent",
      r.applies_to as "appliesTo",
      r.effective_from::text as "effectiveFrom",
      r.effective_to::text as "effectiveTo",
      s.source_url as "sourceUrl",
      s.document_reference as "documentReference"
    from tax_rules r
    left join rate_sources s on s.id = r.source_id
    where r.verification_status = 'verified'
      and r.effective_from <= current_date
      and (r.effective_to is null or r.effective_to >= current_date)
    order by r.category, r.filer_status
  `);
  res.json({ data: result.rows });
});