export interface RateChangeImpact {
  annualImpactGross: number;
  annualImpactNet: number | null;
}

/** Estimated yearly effect of a rate moving from oldRate to newRate on a balance. */
export function calculateRateChangeImpact(
  amount: number,
  oldRate: number,
  newRate: number,
  taxRate: number | null
): RateChangeImpact {
  if (!Number.isFinite(amount) || amount <= 0) throw new RangeError('Invalid amount');
  if (!Number.isFinite(oldRate) || !Number.isFinite(newRate) || oldRate < 0 || newRate < 0) {
    throw new RangeError('Invalid rate');
  }
  if (taxRate !== null && (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100)) {
    throw new RangeError('Invalid tax rate');
  }

  const annualImpactGross = (amount * (newRate - oldRate)) / 100;
  const annualImpactNet =
    taxRate === null ? null : annualImpactGross * (1 - taxRate / 100);

  return { annualImpactGross, annualImpactNet };
}