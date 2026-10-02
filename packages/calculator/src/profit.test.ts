import { describe, expect, it } from 'vitest';
import { calculateProfit } from './profit';

const base = { amount: 10_000_000, annualRate: 10, taxRate: 15, years: 1, reinvest: false };

describe('calculateProfit without reinvestment', () => {
  it('calculates one year', () => {
    const { summary, monthlyEquivalent, annualEquivalent } = calculateProfit(base);
    expect(summary.grossProfit).toBeCloseTo(1_000_000, 2);
    expect(summary.tax).toBeCloseTo(150_000, 2);
    expect(summary.netProfit).toBeCloseTo(850_000, 2);
    expect(summary.projectedValue).toBeCloseTo(10_850_000, 2);
    expect(monthlyEquivalent).toBeCloseTo(70_833.33, 2);
    expect(annualEquivalent).toBeCloseTo(850_000, 2);
  });

  it('calculates five years as simple yearly profit', () => {
    const { summary, monthlyEquivalent } = calculateProfit({ ...base, years: 5 });
    expect(summary.grossProfit).toBeCloseTo(5_000_000, 2);
    expect(summary.tax).toBeCloseTo(750_000, 2);
    expect(summary.netProfit).toBeCloseTo(4_250_000, 2);
    expect(summary.projectedValue).toBeCloseTo(14_250_000, 2);
    expect(monthlyEquivalent).toBeCloseTo(70_833.33, 2);
  });

  it('returns 1, 3 and 5 year projections', () => {
    const { projections } = calculateProfit(base);
    expect(projections.map((p) => p.years)).toEqual([1, 3, 5]);
    expect(projections[0]?.netProfit).toBeCloseTo(850_000, 2);
    expect(projections[1]?.netProfit).toBeCloseTo(2_550_000, 2);
    expect(projections[2]?.netProfit).toBeCloseTo(4_250_000, 2);
  });

  it('handles a fractional duration', () => {
    const { summary } = calculateProfit({ ...base, amount: 1_200_000, taxRate: 0, years: 0.5 });
    expect(summary.grossProfit).toBeCloseTo(60_000, 2);
  });
});

describe('calculateProfit with reinvestment', () => {
  const reinvest = { amount: 1_000_000, annualRate: 10, taxRate: 15, years: 2, reinvest: true };

  it('compounds yearly on the after-tax profit', () => {
    const { summary, monthlyEquivalent, annualEquivalent } = calculateProfit(reinvest);
    // Year 1: gross 100,000, tax 15,000, net 85,000 -> balance 1,085,000
    // Year 2: gross 108,500, tax 16,275, net 92,225 -> balance 1,177,225
    expect(summary.grossProfit).toBeCloseTo(208_500, 2);
    expect(summary.tax).toBeCloseTo(31_275, 2);
    expect(summary.netProfit).toBeCloseTo(177_225, 2);
    expect(summary.projectedValue).toBeCloseTo(1_177_225, 2);
    expect(monthlyEquivalent).toBeCloseTo(7_384.375, 3);
    expect(annualEquivalent).toBeCloseTo(88_612.5, 2);
  });

  it('matches the compound formula with no tax', () => {
    const { summary } = calculateProfit({ ...reinvest, taxRate: 0, years: 1, amount: 100 });
    expect(summary.projectedValue).toBeCloseTo(110, 6);
  });

  it('handles a fractional duration', () => {
    const { summary } = calculateProfit({ ...reinvest, taxRate: 0, years: 1.5 });
    // Year 1: 1,100,000. Half year: 1,100,000 * 10% * 0.5 = 55,000
    expect(summary.projectedValue).toBeCloseTo(1_155_000, 2);
  });

  it('earns more than the payout option over the same period', () => {
    const payout = calculateProfit({ ...reinvest, years: 5, reinvest: false });
    const compounded = calculateProfit({ ...reinvest, years: 5 });
    expect(compounded.summary.netProfit).toBeGreaterThan(payout.summary.netProfit);
  });
});

describe('calculateProfit validation', () => {
  it('rejects invalid input', () => {
    expect(() => calculateProfit({ ...base, years: 0 })).toThrow(RangeError);
    expect(() => calculateProfit({ ...base, amount: -5 })).toThrow(RangeError);
    expect(() => calculateProfit({ ...base, taxRate: 120 })).toThrow(RangeError);
    expect(() => calculateProfit({ ...base, years: Number.NaN })).toThrow(RangeError);
  });
});