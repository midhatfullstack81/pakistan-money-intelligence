export interface ProfitCalculationInput {
  amount: number;
  annualRate: number;
  taxRate: number;
  years: number;
  reinvest: boolean;
}

export interface ProfitCalculationResult {
  grossProfit: number;
  tax: number;
  netProfit: number;
  monthlyEquivalent: number;
  projectedValue: number;
}