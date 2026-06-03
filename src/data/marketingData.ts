import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const marketingChannels = [
  'SEO',
  'Google Ads',
  'Facebook Ads',
  'Instagram',
  'TikTok',
  'YouTube',
  'Email',
  'Influencer marketing',
  'Affiliate marketing',
  'Offline marketing',
  'Partnerships',
];

export const copywritingFrameworks = ['AIDA', 'PAS', 'BAB', '4U', 'Problem-Solution', 'Feature-Benefit', 'Storytelling'];

export const marketingCurrencies = globalCurrencies.filter(currency => currency.enabled);

export const marketingDisclaimer =
  'This tool uses local templates, user-provided assumptions, and transparent formulas. It does not use live ad platform data, keyword volume, CPC, CPM, CTR, conversion rate, competitor data, or AI unless a real backend/API is connected.';

export const contentIdeas = [
  'how-to guide',
  'customer story',
  'myth vs fact',
  'behind the scenes',
  'comparison post',
  'offer announcement',
  'FAQ answer',
  'checklist',
  'case study',
  'short tip',
  'objection handling post',
  'product demo',
];

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function toNumber(value: string | number | undefined, fallback = 0) {
  return parseStoredNumber(value, fallback);
}

export function moneySymbol(currency = 'USD') {
  const code = getCurrencyByCode(currency).code;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: code }).formatToParts(0).find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

export function splitList(input = '') {
  return input.split(/\n|,/).map(item => item.trim()).filter(Boolean);
}

export function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}


