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


export type FilerStatus = 'filer' | 'non_filer';

export type TaxCategory =
  | 'bank_deposit'
  | 'national_savings'
  | 'government_securities'
  | 'other';

export interface TaxRule {
  id: string;
  name: string;
  category: TaxCategory;
  filerStatus: FilerStatus;
  ratePercent: number;
  /** Free-text note on thresholds or conditions, e.g. profit limits. */
  appliesTo: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  sourceUrl: string | null;
  documentReference: string | null;
}


export type Compliance = 'islamic' | 'conventional';

export interface ProductRate {
  rate: number;
  rateType: string;
  payoutFrequency: string;
  tenorMonths: number | null;
  minimumBalance: number | null;
  maximumBalance: number | null;
  effectiveFrom: string;
  verifiedAt: string | null;
  fetchedAt: string | null;
  sourceUrl: string | null;
  documentReference: string | null;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  compliance: Compliance;
  eligibilityNote: string | null;
  providerName: string;
  providerShortName: string | null;
  providerType: string;
  /** Newest verified rate in force today, or null when none is verified yet. */
  latestRate: ProductRate | null;
}


export interface CompareItem {
  product: Product;
  rate: ProductRate;
  summary: ProfitProjection;
  monthlyEquivalent: number;
}


export interface PortfolioHoldingInput {
  id: string;
  amount: number;
  /** Current verified annual rate (%), or null when the product has none. */
  currentRate: number | null;
  /** Rate (%) when the holding was saved, or null if unknown. */
  savedRate: number | null;
}

export interface PortfolioHoldingResult {
  id: string;
  /** Share of the total portfolio amount, in percent. */
  share: number;
  grossAnnual: number | null;
  taxAnnual: number | null;
  netAnnual: number | null;
  netMonthly: number | null;
  /** currentRate minus savedRate, in percentage points. */
  rateChange: number | null;
  annualImpactGross: number | null;
  annualImpactNet: number | null;
}

export interface PortfolioTotals {
  amount: number;
  /** Amount in holdings that have a verified rate. */
  pricedAmount: number;
  grossAnnual: number;
  taxAnnual: number | null;
  netAnnual: number | null;
  netMonthly: number | null;
}

export interface PortfolioCalculation {
  items: PortfolioHoldingResult[];
  totals: PortfolioTotals;
}

export interface PortfolioSummaryItem extends PortfolioHoldingResult {
  productId: string;
  productName: string;
  providerName: string;
  compliance: Compliance;
  amount: number;
  currentRate: number | null;
  rateEffectiveFrom: string | null;
  sourceUrl: string | null;
}

export interface PortfolioSummary {
  items: PortfolioSummaryItem[];
  totals: PortfolioTotals;
}

export interface RateChange {
  id: string;
  productId: string;
  productName: string;
  providerName: string;
  providerType: string;
  compliance: Compliance;
  oldRate: number;
  newRate: number;
  effectiveFrom: string;
  detectedAt: string;
  /** Effect on the user's holdings of this product, or null if they hold none. */
  portfolioImpact: {
    amount: number;
    annualImpactGross: number;
    annualImpactNet: number | null;
  } | null;
}