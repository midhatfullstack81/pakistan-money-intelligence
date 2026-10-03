import type { Compliance, Product } from '@pmi/shared';
import { pool } from '../db/pool';

export async function fetchProducts(filters: {
  compliance?: Compliance;
  q?: string;
}): Promise<Product[]> {
  const result = await pool.query(
    `
    select
      p.id,
      p.name,
      p.category,
      p.compliance,
      p.eligibility_note,
      v.name as provider_name,
      v.short_name as provider_short_name,
      v.provider_type,
      lr.*
    from financial_products p
    join providers v on v.id = p.provider_id
    left join lateral (
      select
        r.rate::float8 as rate,
        r.rate_type,
        r.payout_frequency,
        r.tenor_months,
        r.minimum_balance::float8 as minimum_balance,
        r.maximum_balance::float8 as maximum_balance,
        r.effective_from::text as effective_from,
        r.verified_at,
        r.fetched_at,
        s.source_url,
        s.document_reference
      from product_rates r
      left join rate_sources s on s.id = r.source_id
      where r.product_id = p.id
        and r.verification_status = 'verified'
        and r.effective_from <= current_date
        and (r.effective_to is null or r.effective_to >= current_date)
      order by r.effective_from desc, r.created_at desc
      limit 1
    ) lr on true
    where p.is_active
      and ($1::text is null or p.compliance = $1)
      and ($2::text is null or p.name ilike '%' || $2 || '%' or v.name ilike '%' || $2 || '%')
    order by
      (lr.rate is null),
      (v.provider_type = 'national_savings') desc,
      v.name,
      p.name
    `,
    [filters.compliance ?? null, filters.q || null]
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    compliance: row.compliance,
    eligibilityNote: row.eligibility_note,
    providerName: row.provider_name,
    providerShortName: row.provider_short_name,
    providerType: row.provider_type,
    latestRate:
      row.rate === null
        ? null
        : {
            rate: row.rate,
            rateType: row.rate_type,
            payoutFrequency: row.payout_frequency,
            tenorMonths: row.tenor_months,
            minimumBalance: row.minimum_balance,
            maximumBalance: row.maximum_balance,
            effectiveFrom: row.effective_from,
            verifiedAt: row.verified_at,
            fetchedAt: row.fetched_at,
            sourceUrl: row.source_url,
            documentReference: row.document_reference
          }
  }));
}