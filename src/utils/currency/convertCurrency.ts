export interface CurrencyConversionResult {
  amount: number;
  from: string;
  to: string;
  rate: number;
  source: 'backend' | 'manual';
  lastUpdatedAt?: string;
}

export function convertCurrencyWithRate(amount: number, from: string, to: string, rate?: number): CurrencyConversionResult | null {
  if (!Number.isFinite(amount) || !from || !to) return null;
  if (from === to) return { amount, from, to, rate: 1, source: 'manual' };
  if (!rate || !Number.isFinite(rate) || rate <= 0) return null;
  return { amount: amount * rate, from, to, rate, source: 'manual' };
}
