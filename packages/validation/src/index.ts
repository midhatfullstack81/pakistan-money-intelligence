import { z } from 'zod';

export const profitCalculationSchema = z.object({
  amount: z.number().positive(),
  annualRate: z.number().nonnegative(),
  taxRate: z.number().min(0).max(100),
  years: z.number().positive().max(50),
  reinvest: z.boolean()
});