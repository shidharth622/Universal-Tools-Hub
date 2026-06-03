export type UnitSystem = 'metric' | 'imperial';

export interface GlobalCountry {
  countryCode: string;
  name: string;
  nativeName: string;
  defaultCurrency: string;
  defaultLocale: string;
  timezones: string[];
  phoneCode: string;
  unitSystem: UnitSystem;
}

export const globalCountries: GlobalCountry[] = [
  { countryCode: 'IN', name: 'India', nativeName: 'भारत', defaultCurrency: 'INR', defaultLocale: 'en-IN', timezones: ['Asia/Kolkata'], phoneCode: '+91', unitSystem: 'metric' },
  { countryCode: 'US', name: 'United States', nativeName: 'United States', defaultCurrency: 'USD', defaultLocale: 'en-US', timezones: ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles'], phoneCode: '+1', unitSystem: 'imperial' },
  { countryCode: 'GB', name: 'United Kingdom', nativeName: 'United Kingdom', defaultCurrency: 'GBP', defaultLocale: 'en-GB', timezones: ['Europe/London'], phoneCode: '+44', unitSystem: 'metric' },
  { countryCode: 'CA', name: 'Canada', nativeName: 'Canada', defaultCurrency: 'CAD', defaultLocale: 'en-CA', timezones: ['America/Toronto', 'America/Vancouver'], phoneCode: '+1', unitSystem: 'metric' },
  { countryCode: 'AU', name: 'Australia', nativeName: 'Australia', defaultCurrency: 'AUD', defaultLocale: 'en-AU', timezones: ['Australia/Sydney', 'Australia/Perth'], phoneCode: '+61', unitSystem: 'metric' },
  { countryCode: 'AE', name: 'United Arab Emirates', nativeName: 'الإمارات العربية المتحدة', defaultCurrency: 'AED', defaultLocale: 'ar-AE', timezones: ['Asia/Dubai'], phoneCode: '+971', unitSystem: 'metric' },
  { countryCode: 'SA', name: 'Saudi Arabia', nativeName: 'المملكة العربية السعودية', defaultCurrency: 'SAR', defaultLocale: 'ar-SA', timezones: ['Asia/Riyadh'], phoneCode: '+966', unitSystem: 'metric' },
  { countryCode: 'SG', name: 'Singapore', nativeName: 'Singapore', defaultCurrency: 'SGD', defaultLocale: 'en-SG', timezones: ['Asia/Singapore'], phoneCode: '+65', unitSystem: 'metric' },
  { countryCode: 'DE', name: 'Germany', nativeName: 'Deutschland', defaultCurrency: 'EUR', defaultLocale: 'de-DE', timezones: ['Europe/Berlin'], phoneCode: '+49', unitSystem: 'metric' },
  { countryCode: 'FR', name: 'France', nativeName: 'France', defaultCurrency: 'EUR', defaultLocale: 'fr-FR', timezones: ['Europe/Paris'], phoneCode: '+33', unitSystem: 'metric' },
  { countryCode: 'BR', name: 'Brazil', nativeName: 'Brasil', defaultCurrency: 'BRL', defaultLocale: 'pt-BR', timezones: ['America/Sao_Paulo'], phoneCode: '+55', unitSystem: 'metric' },
  { countryCode: 'JP', name: 'Japan', nativeName: '日本', defaultCurrency: 'JPY', defaultLocale: 'ja-JP', timezones: ['Asia/Tokyo'], phoneCode: '+81', unitSystem: 'metric' },
  { countryCode: 'CN', name: 'China', nativeName: '中国', defaultCurrency: 'CNY', defaultLocale: 'zh-CN', timezones: ['Asia/Shanghai'], phoneCode: '+86', unitSystem: 'metric' },
  { countryCode: 'PK', name: 'Pakistan', nativeName: 'پاکستان', defaultCurrency: 'PKR', defaultLocale: 'ur-PK', timezones: ['Asia/Karachi'], phoneCode: '+92', unitSystem: 'metric' },
  { countryCode: 'BD', name: 'Bangladesh', nativeName: 'বাংলাদেশ', defaultCurrency: 'BDT', defaultLocale: 'bn-BD', timezones: ['Asia/Dhaka'], phoneCode: '+880', unitSystem: 'metric' },
  { countryCode: 'NP', name: 'Nepal', nativeName: 'नेपाल', defaultCurrency: 'NPR', defaultLocale: 'ne-NP', timezones: ['Asia/Kathmandu'], phoneCode: '+977', unitSystem: 'metric' },
  { countryCode: 'LK', name: 'Sri Lanka', nativeName: 'Sri Lanka', defaultCurrency: 'LKR', defaultLocale: 'si-LK', timezones: ['Asia/Colombo'], phoneCode: '+94', unitSystem: 'metric' },
  { countryCode: 'MX', name: 'Mexico', nativeName: 'México', defaultCurrency: 'MXN', defaultLocale: 'es-MX', timezones: ['America/Mexico_City'], phoneCode: '+52', unitSystem: 'metric' },
  { countryCode: 'ZA', name: 'South Africa', nativeName: 'South Africa', defaultCurrency: 'ZAR', defaultLocale: 'en-ZA', timezones: ['Africa/Johannesburg'], phoneCode: '+27', unitSystem: 'metric' },
  { countryCode: 'KR', name: 'South Korea', nativeName: '대한민국', defaultCurrency: 'KRW', defaultLocale: 'ko-KR', timezones: ['Asia/Seoul'], phoneCode: '+82', unitSystem: 'metric' },
];

export function getCountryByCode(code?: string) {
  const normalized = String(code || '').toUpperCase();
  return globalCountries.find(country => country.countryCode === normalized) || globalCountries[1];
}
