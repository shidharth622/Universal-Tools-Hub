export interface GlobalCurrency {
  code: string;
  name: string;
  symbol: string;
  decimalDigits: number;
  countries: string[];
  enabled: boolean;
}

export const globalCurrencies: GlobalCurrency[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', decimalDigits: 2, countries: ['US', 'EC', 'SV', 'PA'], enabled: true },
  { code: 'EUR', name: 'Euro', symbol: '€', decimalDigits: 2, countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'IE', 'PT', 'AT', 'BE', 'FI', 'GR'], enabled: true },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', decimalDigits: 2, countries: ['IN'], enabled: true },
  { code: 'GBP', name: 'British Pound', symbol: '£', decimalDigits: 2, countries: ['GB'], enabled: true },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', decimalDigits: 2, countries: ['AE'], enabled: true },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س', decimalDigits: 2, countries: ['SA'], enabled: true },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', decimalDigits: 2, countries: ['CA'], enabled: true },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', decimalDigits: 2, countries: ['AU'], enabled: true },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', decimalDigits: 2, countries: ['SG'], enabled: true },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', decimalDigits: 0, countries: ['JP'], enabled: true },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', decimalDigits: 2, countries: ['CN'], enabled: true },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', decimalDigits: 2, countries: ['CH'], enabled: true },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', decimalDigits: 2, countries: ['NZ'], enabled: true },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', decimalDigits: 2, countries: ['ZA'], enabled: true },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', decimalDigits: 2, countries: ['BR'], enabled: true },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', decimalDigits: 2, countries: ['MX'], enabled: true },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', decimalDigits: 2, countries: ['RU'], enabled: true },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', decimalDigits: 0, countries: ['KR'], enabled: true },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', decimalDigits: 0, countries: ['ID'], enabled: true },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', decimalDigits: 2, countries: ['TH'], enabled: true },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', decimalDigits: 2, countries: ['MY'], enabled: true },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', decimalDigits: 2, countries: ['PH'], enabled: true },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', decimalDigits: 2, countries: ['PK'], enabled: true },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', decimalDigits: 2, countries: ['BD'], enabled: true },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs', decimalDigits: 2, countries: ['LK'], enabled: true },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: 'रू', decimalDigits: 2, countries: ['NP'], enabled: true },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', decimalDigits: 2, countries: ['HK'], enabled: true },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', decimalDigits: 2, countries: ['SE'], enabled: true },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', decimalDigits: 2, countries: ['NO'], enabled: true },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', decimalDigits: 2, countries: ['DK'], enabled: true },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', decimalDigits: 2, countries: ['PL'], enabled: true },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', decimalDigits: 2, countries: ['CZ'], enabled: true },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', decimalDigits: 0, countries: ['HU'], enabled: true },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', decimalDigits: 2, countries: ['TR'], enabled: true },
  { code: 'ILS', name: 'Israeli New Shekel', symbol: '₪', decimalDigits: 2, countries: ['IL'], enabled: true },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', decimalDigits: 2, countries: ['EG'], enabled: true },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', decimalDigits: 2, countries: ['NG'], enabled: true },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', decimalDigits: 2, countries: ['KE'], enabled: true },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', decimalDigits: 2, countries: ['GH'], enabled: true },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', decimalDigits: 2, countries: ['AR'], enabled: true },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', decimalDigits: 0, countries: ['CL'], enabled: true },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', decimalDigits: 2, countries: ['CO'], enabled: true },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', decimalDigits: 2, countries: ['PE'], enabled: true },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', decimalDigits: 0, countries: ['VN'], enabled: true },
  { code: 'TWD', name: 'New Taiwan Dollar', symbol: 'NT$', decimalDigits: 2, countries: ['TW'], enabled: true },
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'ر.ق', decimalDigits: 2, countries: ['QA'], enabled: true },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', decimalDigits: 3, countries: ['KW'], enabled: true },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', decimalDigits: 3, countries: ['BH'], enabled: true },
  { code: 'OMR', name: 'Omani Rial', symbol: 'ر.ع.', decimalDigits: 3, countries: ['OM'], enabled: true },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'د.ا', decimalDigits: 3, countries: ['JO'], enabled: true },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'DH', decimalDigits: 2, countries: ['MA'], enabled: true },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', decimalDigits: 2, countries: ['RO'], enabled: true },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', decimalDigits: 2, countries: ['UA'], enabled: true },
  { code: 'ISK', name: 'Icelandic Krona', symbol: 'kr', decimalDigits: 0, countries: ['IS'], enabled: true },
];

export function getCurrencyByCode(code?: string) {
  const normalized = String(code || '').toUpperCase();
  return globalCurrencies.find(currency => currency.code === normalized) || globalCurrencies[0];
}

export function getCurrencyForCountry(countryCode?: string) {
  const normalized = String(countryCode || '').toUpperCase();
  return globalCurrencies.find(currency => currency.countries.includes(normalized)) || getCurrencyByCode('USD');
}
