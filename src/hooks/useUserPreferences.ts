import { useApp } from '../context/AppContext';

export function useUserPreferences() {
  const app = useApp();
  return {
    language: app.language,
    locale: app.locale,
    country: app.country,
    currency: app.currency,
    timezone: app.timezone,
    unitSystem: app.unitSystem,
    aiAssistantLanguage: app.aiAssistantLanguage,
    aiAssistantCurrency: app.aiAssistantCurrency,
    localeSetupComplete: app.localeSetupComplete,
    setLanguage: app.setLanguage,
    setCountry: app.setCountry,
    setCurrency: app.setCurrency,
    setTimezone: app.setTimezone,
    setUnitSystem: app.setUnitSystem,
    setAiAssistantLanguage: app.setAiAssistantLanguage,
    setAiAssistantCurrency: app.setAiAssistantCurrency,
    setLocaleSetupComplete: app.setLocaleSetupComplete,
  };
}
