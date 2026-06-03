export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function parseNumberInput(value: string | number, label = 'Value'): ValidationResult<number> {
  const parsed = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(parsed)) return { ok: false, error: `${label} must be a valid number.` };
  return { ok: true, value: parsed };
}

export function parsePositiveNumber(value: string | number, label = 'Value', allowZero = false): ValidationResult<number> {
  const parsed = parseNumberInput(value, label);
  if (!parsed.ok) return parsed;
  if (allowZero ? parsed.value < 0 : parsed.value <= 0) {
    return { ok: false, error: `${label} must be ${allowZero ? '0 or greater' : 'greater than 0'}.` };
  }
  return parsed;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function validateFile(file: File, options: { maxMb?: number; types?: string[] }) {
  const maxMb = options.maxMb ?? 25;
  if (file.size > maxMb * 1024 * 1024) return `${file.name} is larger than ${maxMb}MB.`;
  if (options.types?.length && !options.types.includes(file.type)) {
    return `${file.name} must be one of: ${options.types.join(', ')}.`;
  }
  return '';
}
