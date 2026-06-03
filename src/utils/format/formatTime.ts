export type TimeFormatMode = 'auto' | '12' | '24';

export function formatLocalizedTime(value: Date | string | number, locale = 'en-US', timezone?: string, mode: TimeFormatMode = 'auto') {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: mode === 'auto' ? undefined : mode === '12',
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}
