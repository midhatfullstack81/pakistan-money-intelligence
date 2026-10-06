import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

const sourceSchema = z.object({
  url: z.string().url(),
  documentReference: z.string().min(1),
  type: z.enum(['official_website', 'official_pdf', 'sbp', 'national_savings', 'other'])
});

const rateSchema = z.object({
  provider: z.string().min(1),
  product: z.string().min(1),
  rate: z.number().min(0).max(100),
  rateType: z.enum(['fixed', 'variable', 'expected_profit']),
  payoutFrequency: z.enum(['monthly', 'quarterly', 'half_yearly', 'yearly', 'at_maturity']),
  tenorMonths: z.number().int().positive().nullable().default(null),
  minimumBalance: z.number().nonnegative().nullable().default(null),
  maximumBalance: z.number().positive().nullable().default(null),
  effectiveFrom: isoDate,
  publishedAt: isoDate.nullable().default(null),
  notes: z.string().nullable().default(null),
  source: sourceSchema
});

export const rateFileSchema = z.object({
  /** true only when a person has checked every rate against its source. */
  verified: z.boolean(),
  rates: z.array(rateSchema).min(1)
});