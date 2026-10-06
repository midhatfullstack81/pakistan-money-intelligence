import { describe, expect, it } from 'vitest';
import { calculatePortfolio } from './portfolio';

describe('calculatePortfolio', () => {
  const holdings = [
    { id: 'a', amount: 5_000_000, currentRate: 7.5, savedRate: 7 },
    { id: 'b', amount: 5_000_000, currentRate: 10, savedRate: null }
  ];

  it('calculates income, allocation and rate impact with tax', () => {
    const { items, totals } = calculatePortfolio(holdings, 15);
    const [a, b] = items;

    expect(a?.share).toBeCloseTo(50, 6);
    expect(a?.grossAnnual).toBeCloseTo(375_000, 2);
    expect(a?.taxAnnual).toBeCloseTo(56_250, 2);
    expect(a?.netAnnual).toBeCloseTo(318_750, 2);
    expect(a?.netMonthly).toBeCloseTo(26_562.5, 2);
    // Old rate 7%, new rate 7.5% on Rs. 5,000,000
    expect(a?.rateChange).toBeCloseTo(0.5, 6);
    expect(a?.annualImpactGross).toBeCloseTo(25_000, 2);
    expect(a?.annualImpactNet).toBeCloseTo(21_250, 2);

    expect(b?.grossAnnual).toBeCloseTo(500_000, 2);
    expect(b?.netAnnual).toBeCloseTo(425_000, 2);
    expect(b?.rateChange).toBeNull();
    expect(b?.annualImpactNet).toBeNull();

    expect(totals.amount).toBe(10_000_000);
    expect(totals.pricedAmount).toBe(10_000_000);
    expect(totals.grossAnnual).toBeCloseTo(875_000, 2);
    expect(totals.taxAnnual).toBeCloseTo(131_250, 2);
    expect(totals.netAnnual).toBeCloseTo(743_750, 2);
    expect(totals.netMonthly).toBeCloseTo(61_979.1667, 3);
  });

  it('leaves tax and net empty when no tax rate is given', () => {
    const { items, totals } = calculatePortfolio(holdings, null);
    expect(items[0]?.grossAnnual).toBeCloseTo(375_000, 2);
    expect(items[0]?.netAnnual).toBeNull();
    expect(items[0]?.annualImpactGross).toBeCloseTo(25_000, 2);
    expect(items[0]?.annualImpactNet).toBeNull();
    expect(totals.taxAnnual).toBeNull();
    expect(totals.netAnnual).toBeNull();
    expect(totals.netMonthly).toBeNull();
  });

  it('skips holdings without a verified rate in the income totals', () => {
    const { items, totals } = calculatePortfolio(
      [
        { id: 'a', amount: 1_000_000, currentRate: null, savedRate: null },
        { id: 'b', amount: 3_000_000, currentRate: 10, savedRate: null }
      ],
      0
    );
    expect(items[0]?.grossAnnual).toBeNull();
    expect(items[0]?.share).toBeCloseTo(25, 6);
    expect(totals.amount).toBe(4_000_000);
    expect(totals.pricedAmount).toBe(3_000_000);
    expect(totals.grossAnnual).toBeCloseTo(300_000, 2);
  });

  it('shows a negative impact when the rate drops', () => {
    const { items } = calculatePortfolio(
      [{ id: 'a', amount: 1_000_000, currentRate: 7, savedRate: 8 }],
      20
    );
    expect(items[0]?.rateChange).toBeCloseTo(-1, 6);
    expect(items[0]?.annualImpactGross).toBeCloseTo(-10_000, 2);
    expect(items[0]?.annualImpactNet).toBeCloseTo(-8_000, 2);
  });

  it('handles an empty portfolio and rejects invalid input', () => {
    expect(calculatePortfolio([], 15).totals.amount).toBe(0);
    expect(() =>
      calculatePortfolio([{ id: 'a', amount: 0, currentRate: 5, savedRate: null }], 15)
    ).toThrow(RangeError);
    expect(() => calculatePortfolio(holdings, 120)).toThrow(RangeError);
  });
});