import type {
  PortfolioCalculation,
  PortfolioHoldingInput,
  PortfolioHoldingResult
} from '@pmi/shared';

/**
 * Estimates yearly income for each holding at its current verified rate.
 * Tax and net figures are null when no tax rate is given; income figures are
 * null for holdings that have no verified rate.
 */
export function calculatePortfolio(
  holdings: PortfolioHoldingInput[],
  taxRate: number | null
): PortfolioCalculation {
  if (taxRate !== null && (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100)) {
    throw new RangeError('Invalid tax rate');
  }
  for (const holding of holdings) {
    if (!Number.isFinite(holding.amount) || holding.amount <= 0) {
      throw new RangeError('Invalid holding amount');
    }
  }

  const total = holdings.reduce((sum, holding) => sum + holding.amount, 0);
  const taxShare = taxRate === null ? null : taxRate / 100;

  let pricedAmount = 0;
  let grossTotal = 0;

  const items = holdings.map((holding): PortfolioHoldingResult => {
    const share = total > 0 ? (holding.amount / total) * 100 : 0;

    const rateChange =
      holding.currentRate !== null && holding.savedRate !== null
        ? holding.currentRate - holding.savedRate
        : null;
    const annualImpactGross = rateChange === null ? null : (holding.amount * rateChange) / 100;
    const annualImpactNet =
      annualImpactGross === null || taxShare === null
        ? null
        : annualImpactGross * (1 - taxShare);

    const base = { id: holding.id, share, rateChange, annualImpactGross, annualImpactNet };

    if (holding.currentRate === null) {
      return { ...base, grossAnnual: null, taxAnnual: null, netAnnual: null, netMonthly: null };
    }

    const grossAnnual = (holding.amount * holding.currentRate) / 100;
    const taxAnnual = taxShare === null ? null : grossAnnual * taxShare;
    const netAnnual = taxAnnual === null ? null : grossAnnual - taxAnnual;

    pricedAmount += holding.amount;
    grossTotal += grossAnnual;

    return {
      ...base,
      grossAnnual,
      taxAnnual,
      netAnnual,
      netMonthly: netAnnual === null ? null : netAnnual / 12
    };
  });

  const taxAnnual = taxShare === null ? null : grossTotal * taxShare;
  const netAnnual = taxAnnual === null ? null : grossTotal - taxAnnual;

  return {
    items,
    totals: {
      amount: total,
      pricedAmount,
      grossAnnual: grossTotal,
      taxAnnual,
      netAnnual,
      netMonthly: netAnnual === null ? null : netAnnual / 12
    }
  };
}