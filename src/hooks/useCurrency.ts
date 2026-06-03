import { useApp } from '../context/AppContext';

export function useCurrency() {
  const app = useApp();
  return {
    currency: app.currency,
    currencySymbol: app.currencySymbol,
    exchangeApiStatus: app.exchangeApiStatus,
    exchangeApiMessage: app.exchangeApiMessage,
    exchangeRates: app.exchangeRates,
    manualExchangeRates: app.manualExchangeRates,
    setCurrency: app.setCurrency,
    formatCurrency: app.formatCurrency,
    convertAmount: app.convertAmount,
    setManualExchangeRate: app.setManualExchangeRate,
  };
}
