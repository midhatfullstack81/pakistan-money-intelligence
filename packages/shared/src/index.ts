export interface ProfitCalculationInput {
  amount: number;
  annualRate: number;
  taxRate: number;
  years: number;
  reinvest: boolean;
}

/** Totals over a period of `years`. All figures are estimates. */
export interface ProfitProjection {
  years: number;
  grossProfit: number;
  tax: number;
  netProfit: number;
  /** Principal plus total net profit at the end of the period. */
  projectedValue: number;
}

export interface ProfitCalculationResult {
  /** Totals for the duration the user chose. */
  summary: ProfitProjection;
  /** Average net profit per month over the chosen duration. */
  monthlyEquivalent: number;
  /** Average net profit per year over the chosen duration. */
  annualEquivalent: number;
  /** Fixed 1, 3 and 5-year projections. */
  projections: ProfitProjection[];
}