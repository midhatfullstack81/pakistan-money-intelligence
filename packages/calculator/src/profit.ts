import type { ProfitCalculationInput, ProfitCalculationResult } from '@pmi/shared';

export function calculateProfit(input: ProfitCalculationInput): ProfitCalculationResult {
  const { amount, annualRate, taxRate, years, reinvest } = input;
  const grossProfit = amount * (annualRate / 100);
  const tax = grossProfit * (taxRate / 100);
  const netProfit = grossProfit - tax;
  const monthlyEquivalent = netProfit / 12;

  const projectedValue = reinvest
    ? amount * Math.pow(1 + (annualRate / 100), years)
    : amount + netProfit * years;

  return {
    grossProfit,
    tax,
    netProfit,
    monthlyEquivalent,
    projectedValue
  };
}
