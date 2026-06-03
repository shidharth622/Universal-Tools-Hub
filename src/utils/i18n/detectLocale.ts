import { getCountryByCode } from '../../data/countries';
import { getCurrencyForCountry } from '../../data/currencies';
import { getLanguageByLocale } from '../../data/languages';

export function detectBrowserLocale() {
  const locale = navigator.languages?.[0] || navigator.language || 'en-US';
  const language = getLanguageByLocale(locale);
  const countryCode = locale.split('-')[1]?.toUpperCase() || 'US';
  const country = getCountryByCode(countryCode);
  const currency = getCurrencyForCountry(country.countryCode);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || country.timezones[0] || 'UTC';
  return { locale: language.locale || locale, language: language.code, country: country.countryCode, currency: currency.code, timezone, unitSystem: country.unitSystem };
}
