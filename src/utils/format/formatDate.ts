export type DateFormatMode = 'auto' | 'dd-mm-yyyy' | 'mm-dd-yyyy' | 'yyyy-mm-dd';

export function formatLocalizedDate(value: Date | string | number, locale = 'en-US', timezone?: string, mode: DateFormatMode = 'auto') {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  if (mode === 'yyyy-mm-dd') return date.toISOString().slice(0, 10);
  if (mode === 'dd-mm-yyyy' || mode === 'mm-dd-yyyy') {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return mode === 'dd-mm-yyyy' ? `${day}/${month}/${year}` : `${month}/${day}/${year}`;
  }
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}
