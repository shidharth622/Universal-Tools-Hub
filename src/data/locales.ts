export interface LocaleFormatProfile {
  locale: string;
  numberExample: string;
  currencyExample: string;
  dateExample: string;
  direction: 'ltr' | 'rtl';
  defaultCurrency: string;
}

export const localeFormatProfiles: LocaleFormatProfile[] = [
  { locale: 'en-US', numberExample: '1,234,567.89', currencyExample: '$1,234,567.89', dateExample: '05/23/2026', direction: 'ltr', defaultCurrency: 'USD' },
  { locale: 'en-IN', numberExample: '12,34,567.89', currencyExample: '₹12,34,567.89', dateExample: '23/05/2026', direction: 'ltr', defaultCurrency: 'INR' },
  { locale: 'hi-IN', numberExample: '12,34,567.89', currencyExample: '₹12,34,567.89', dateExample: '23/05/2026', direction: 'ltr', defaultCurrency: 'INR' },
  { locale: 'gu-IN', numberExample: '12,34,567.89', currencyExample: '₹12,34,567.89', dateExample: '23/05/2026', direction: 'ltr', defaultCurrency: 'INR' },
  { locale: 'de-DE', numberExample: '1.234.567,89', currencyExample: '1.234.567,89 €', dateExample: '23.05.2026', direction: 'ltr', defaultCurrency: 'EUR' },
  { locale: 'fr-FR', numberExample: '1 234 567,89', currencyExample: '1 234 567,89 €', dateExample: '23/05/2026', direction: 'ltr', defaultCurrency: 'EUR' },
  { locale: 'es-ES', numberExample: '1.234.567,89', currencyExample: '1.234.567,89 €', dateExample: '23/5/2026', direction: 'ltr', defaultCurrency: 'EUR' },
  { locale: 'ar-SA', numberExample: '١٬٢٣٤٬٥٦٧٫٨٩', currencyExample: '١٬٢٣٤٬٥٦٧٫٨٩ ر.س', dateExample: '٢٣/٠٥/٢٠٢٦', direction: 'rtl', defaultCurrency: 'SAR' },
  { locale: 'ja-JP', numberExample: '1,234,567.89', currencyExample: '￥1,234,568', dateExample: '2026/05/23', direction: 'ltr', defaultCurrency: 'JPY' },
];
