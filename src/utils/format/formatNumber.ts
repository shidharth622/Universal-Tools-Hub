export type NumberFormatMode = 'auto' | 'us' | 'indian' | 'european';

function localeForMode(locale: string, mode: NumberFormatMode) {
  if (mode === 'us') return 'en-US';
  if (mode === 'indian') return 'en-IN';
  if (mode === 'european') return 'de-DE';
  return locale || 'en-US';
}

export function formatLocalizedNumber(value: number, locale = 'en-US', options: Intl.NumberFormatOptions = {}, mode: NumberFormatMode = 'auto') {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat(localeForMode(locale, mode), options).format(safe);
  } catch {
    return String(safe);
  }
}

export function formatCompactNumber(value: number, locale = 'en-US') {
  return formatLocalizedNumber(value, locale, { notation: 'compact', maximumFractionDigits: 1 });
}

export function parseLocalizedNumber(input: string | number, locale = 'en-US') {
  if (typeof input === 'number') return Number.isFinite(input) ? input : NaN;
  const raw = String(input || '').trim();
  if (!raw) return NaN;
  const normalizedDigits = raw
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[₹$€£¥₩₽₺₨৳₫₦₪฿₱₴]|[A-Z]{3}|Rs\.?|د\.إ|ر\.س|ر\.ق|د\.ك|\.د\.ب|ر\.ع\.|د\.ا/gi, '')
    .replace(/\s+/g, '');
  const sampleParts = new Intl.NumberFormat(locale || 'en-US').formatToParts(1234567.89);
  const decimal = sampleParts.find(part => part.type === 'decimal')?.value || '.';
  let cleaned = normalizedDigits.replace(new RegExp(`[^0-9\\-+.,${decimal}]`, 'g'), '');
  if (decimal === ',') {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if ((cleaned.match(/,/g) || []).length > 0 && (cleaned.match(/\./g) || []).length === 0) {
    const lastComma = cleaned.lastIndexOf(',');
    const decimalCandidate = cleaned.length - lastComma - 1;
    cleaned = decimalCandidate > 0 && decimalCandidate <= 2 ? cleaned.replace(/,/g, match => (cleaned.indexOf(match) === lastComma ? '.' : '')) : cleaned.replace(/,/g, '');
  } else {
    cleaned = cleaned.replace(/,/g, '');
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}
