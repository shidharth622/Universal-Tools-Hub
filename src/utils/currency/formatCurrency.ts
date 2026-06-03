import { getCurrencyByCode } from '../../data/currencies';
import type { NumberFormatMode } from '../format/formatNumber';

function localeForMode(locale: string, mode: NumberFormatMode) {
  if (mode === 'us') return 'en-US';
  if (mode === 'indian') return 'en-IN';
  if (mode === 'european') return 'de-DE';
  return locale || 'en-US';
}

export function formatGlobalCurrency(value: number, currencyCode = 'USD', locale = 'en-US', mode: NumberFormatMode = 'auto', showCode = false) {
  const currency = getCurrencyByCode(currencyCode);
  const safe = Number.isFinite(value) ? value : 0;
  try {
    const formatted = new Intl.NumberFormat(localeForMode(locale, mode), {
      style: 'currency',
      currency: currency.code,
      maximumFractionDigits: currency.decimalDigits,
      minimumFractionDigits: currency.decimalDigits > 0 ? 2 : 0,
    }).format(safe);
    return showCode ? `${formatted} ${currency.code}` : formatted;
  } catch {
    const fixed = safe.toFixed(currency.decimalDigits);
    return `${currency.symbol}${fixed}${showCode ? ` ${currency.code}` : ''}`;
  }
}
