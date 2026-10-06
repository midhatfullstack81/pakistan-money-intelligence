import { z } from 'zod';

export const profitCalculationSchema = z.object({
  amount: z.number().positive(),
  annualRate: z.number().nonnegative(),
  taxRate: z.number().min(0).max(100),
  years: z.number().positive().max(50),
  reinvest: z.boolean()
});

export const compareInputSchema = z.object({
  amount: z.number().positive(),
  taxRate: z.number().min(0).max(100),
  years: z.number().positive().max(50),
  reinvest: z.boolean(),
  compliance: z.enum(['islamic', 'conventional']).optional()
});


export const portfolioSummarySchema = z.object({
  holdings: z
    .array(
      z.object({
        id: z.string().min(1).max(64),
        productId: z.string().uuid(),
        amount: z.number().positive(),
        savedRate: z.number().nonnegative().nullable()
      })
    )
    .max(100),
  taxRate: z.number().min(0).max(100).nullable()
});