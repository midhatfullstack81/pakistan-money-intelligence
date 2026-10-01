export type TaxStatus = 'filer' | 'non_filer';
export type ProductType = 'bank_savings' | 'term_deposit' | 'national_savings' | 'other';
export type BankingMode = 'islamic' | 'conventional' | 'all';

export interface FinancialProduct {
  id: string;
  provider: string;
  name: string;
  productType: ProductType;
  bankingMode: Exclude<BankingMode, 'all'>;
  rate: number;
  rateType: string;
  payoutFrequency?: string;
  minimumAmount?: number;
  maximumAmount?: number;
  effectiveFrom: string;
  sourceUrl: string;
  verifiedAt: string;
}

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

export interface FuelPrice {
  petrol: number;
  diesel: number;
  effectiveFrom: string;
  sourceUrl: string;
  verifiedAt: string;
}
