/** Formats a number as Pakistani rupees with lakh/crore grouping, e.g. Rs. 1,42,50,000. */
export function formatRs(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const grouped = rest
    ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`
    : lastThree;
  return `${sign}Rs. ${grouped}`;
}

export function parseNumber(text: string): number {
  if (text.trim() === '') return Number.NaN;
  return Number(text.replace(/[,\s]/g, ''));
}

/** Like formatRs, but with an explicit + or - sign. */
export function formatSignedRs(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : '';
  return `${sign}${formatRs(Math.abs(rounded))}`;
}