import type {
  ProfitCalculationInput,
  ProfitCalculationResult,
  ProfitProjection
} from '@pmi/shared';

const STANDARD_YEARS = [1, 3, 5] as const;
const MAX_YEARS = 100;

function assertValid(input: ProfitCalculationInput): void {
  const { amount, annualRate, taxRate, years } = input;
  const numbers = [amount, annualRate, taxRate, years];

  if (!numbers.every(Number.isFinite)) {
    throw new RangeError('Profit calculation input must be finite numbers');
  }
  if (
    amount <= 0 ||
    annualRate < 0 ||
    taxRate < 0 ||
    taxRate > 100 ||
    years <= 0 ||
    years > MAX_YEARS
  ) {
    throw new RangeError('Invalid profit calculation input');
  }
}

/**
 * Projects profit over `years`, one year at a time (the last year may be partial).
 * Tax is applied to each year's gross profit. With reinvestment, the next year
 * earns on principal plus the net profit accumulated so far.
 */
export function projectProfit(input: ProfitCalculationInput, years: number): ProfitProjection {
  const rate = input.annualRate / 100;
  const taxShare = input.taxRate / 100;

  let grossProfit = 0;
  let tax = 0;
  let netProfit = 0;
  let remaining = years;

  while (remaining > 0) {
    const fraction = Math.min(1, remaining);
    const base = input.reinvest ? input.amount + netProfit : input.amount;
    const yearGross = base * rate * fraction;
    const yearTax = yearGross * taxShare;

    grossProfit += yearGross;
    tax += yearTax;
    netProfit += yearGross - yearTax;
    remaining -= fraction;
  }

  return {
    years,
    grossProfit,
    tax,
    netProfit,
    projectedValue: input.amount + netProfit
  };
}

export function calculateProfit(input: ProfitCalculationInput): ProfitCalculationResult {
  assertValid(input);

  const summary = projectProfit(input, input.years);

  return {
    summary,
    monthlyEquivalent: summary.netProfit / (input.years * 12),
    annualEquivalent: summary.netProfit / input.years,
    projections: STANDARD_YEARS.map((years) => projectProfit(input, years))
  };
}