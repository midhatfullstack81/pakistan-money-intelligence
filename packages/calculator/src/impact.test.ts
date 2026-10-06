import { describe, expect, it } from 'vitest';
import { calculateRateChangeImpact } from './impact';

describe('calculateRateChangeImpact', () => {
  it('handles the 7% to 7.5% example on Rs. 5,000,000', () => {
    const impact = calculateRateChangeImpact(5_000_000, 7, 7.5, 15);
    expect(impact.annualImpactGross).toBeCloseTo(25_000, 2);
    expect(impact.annualImpactNet).toBeCloseTo(21_250, 2);
  });

  it('leaves net empty when no tax rate is given', () => {
    const impact = calculateRateChangeImpact(5_000_000, 7, 7.5, null);
    expect(impact.annualImpactGross).toBeCloseTo(25_000, 2);
    expect(impact.annualImpactNet).toBeNull();
  });

  it('is negative when the rate drops', () => {
    const impact = calculateRateChangeImpact(1_000_000, 8, 7, 20);
    expect(impact.annualImpactGross).toBeCloseTo(-10_000, 2);
    expect(impact.annualImpactNet).toBeCloseTo(-8_000, 2);
  });

  it('rejects invalid input', () => {
    expect(() => calculateRateChangeImpact(0, 7, 7.5, 15)).toThrow(RangeError);
    expect(() => calculateRateChangeImpact(100, -1, 7.5, 15)).toThrow(RangeError);
    expect(() => calculateRateChangeImpact(100, 7, 7.5, 120)).toThrow(RangeError);
  });
});