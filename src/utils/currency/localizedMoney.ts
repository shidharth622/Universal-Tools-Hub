import { getCurrencyByCode } from '../../data/currencies';
import { formatGlobalCurrency } from './formatCurrency';
import { parseLocalizedNumber, type NumberFormatMode } from '../format/formatNumber';

type StoredLocalePreferences = {
  locale?: string;
  currency?: string;
  numberFormat?: NumberFormatMode;
};

function storedPreferences(): StoredLocalePreferences {
  try {
    return JSON.parse(localStorage.getItem('uthub_global_locale_preferences') || '{}') as StoredLocalePreferences;
  } catch {
    return {};
  }
}

export function currentStoredCurrency(fallback = 'USD') {
  const preferences = storedPreferences();
  return getCurrencyByCode(preferences.currency || localStorage.getItem('currency') || fallback).code;
}

export function formatStoredMoney(value: number, currencyCode?: string) {
  const preferences = storedPreferences();
  return formatGlobalCurrency(
    Number.isFinite(value) ? value : 0,
    getCurrencyByCode(currencyCode || preferences.currency || 'USD').code,
    preferences.locale || 'en-US',
    preferences.numberFormat || 'auto',
  );
}

export function parseStoredNumber(value: string | number | undefined, fallback = 0) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  const preferences = storedPreferences();
  const parsed = parseLocalizedNumber(String(value ?? ''), preferences.locale || 'en-US');
  return Number.isFinite(parsed) ? parsed : fallback;
}
