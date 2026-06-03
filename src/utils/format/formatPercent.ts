export function formatLocalizedPercent(value: number, locale = 'en-US', maximumFractionDigits = 2) {
  try {
    return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits }).format((Number.isFinite(value) ? value : 0) / 100);
  } catch {
    return `${Number.isFinite(value) ? value.toFixed(maximumFractionDigits) : '0'}%`;
  }
}
