import { useApp } from '../context/AppContext';

export function useLocale() {
  const app = useApp();
  return {
    language: app.language,
    locale: app.locale,
    country: app.country,
    timezone: app.timezone,
    unitSystem: app.unitSystem,
    numberFormat: app.numberFormat,
    dateFormat: app.dateFormat,
    timeFormat: app.timeFormat,
    setLanguage: app.setLanguage,
    setLocale: app.setLocale,
    setCountry: app.setCountry,
    setTimezone: app.setTimezone,
    setUnitSystem: app.setUnitSystem,
    setNumberFormat: app.setNumberFormat,
    setDateFormat: app.setDateFormat,
    setTimeFormat: app.setTimeFormat,
    formatNumber: app.formatNumber,
    formatDate: app.formatDate,
    formatTime: app.formatTime,
    formatPercent: app.formatPercent,
    parseNumber: app.parseNumber,
  };
}
