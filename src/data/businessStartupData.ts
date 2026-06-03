import { globalCurrencies, getCurrencyByCode } from './currencies';
import { formatGlobalCurrency } from '../utils/currency/formatCurrency';
import type { NumberFormatMode } from '../utils/format/formatNumber';

export const businessTypes = ['startup', 'SaaS', 'agency', 'e-commerce', 'local shop', 'service business', 'freelancing business', 'marketplace', 'mobile app'];

export const currencies = globalCurrencies.filter(currency => currency.enabled);

export const startupNiches = ['AI', 'e-commerce', 'education', 'health', 'finance', 'food', 'travel', 'productivity', 'local services', 'creator economy', 'SaaS', 'mobile app'];

export const ideaPatterns = [
  { name: '{audience} Workflow Hub', pitch: 'A simple platform that helps {audience} manage {niche} tasks faster.' },
  { name: '{niche} Micro SaaS', pitch: 'A focused subscription tool for one painful {niche} workflow.' },
  { name: 'Local {niche} Connect', pitch: 'A marketplace connecting {audience} with trusted {niche} providers.' },
  { name: '{audience} Growth Kit', pitch: 'Templates, tracking, and automation for {audience} trying to grow.' },
  { name: 'Smart {niche} Planner', pitch: 'A lightweight planning app for {audience} with reminders and analytics.' },
];

export const nameParts = {
  modern: ['Nexa', 'Vanta', 'Luma', 'Nova', 'Astra', 'Zeno', 'Kivo', 'Maven'],
  premium: ['Prime', 'Elite', 'Sterling', 'Noble', 'Apex', 'Luxe', 'Crown', 'Prestige'],
  tech: ['Stack', 'Cloud', 'Flow', 'Byte', 'Grid', 'Logic', 'Labs', 'Pilot'],
  playful: ['Spark', 'Buzzy', 'Happy', 'Pop', 'Jolly', 'Zing', 'Wink', 'Bloom'],
  luxury: ['Maison', 'Opal', 'Velvet', 'Royale', 'Eden', 'Ivory', 'Monarch', 'Aura'],
  Indian: ['Bharat', 'Desi', 'Udaan', 'Sutra', 'Bazaar', 'Yatra', 'Mitra', 'Karma'],
  global: ['Atlas', 'Orbit', 'Bridge', 'World', 'Union', 'Vista', 'Summit', 'Terra'],
  short: ['Up', 'Go', 'Zen', 'Fox', 'Arc', 'Hub', 'Bee', 'One'],
};

export const sloganTemplates = [
  '{benefit} for {audience}.',
  'Built for better {industry}.',
  'Where {audience} achieve {benefit}.',
  'Simple tools. Stronger {industry}.',
  '{business}: made to move you forward.',
  'Your smarter way to {benefit}.',
];

export const pitchSlides = ['Title', 'Problem', 'Solution', 'Market Size', 'Product', 'Business Model', 'Traction', 'Competition', 'Go-To-Market', 'Team', 'Financials', 'Funding Ask', 'Closing'];

export const marketingChannels = ['SEO', 'Instagram', 'Facebook Ads', 'Google Ads', 'YouTube', 'Email', 'Influencers', 'Offline', 'Affiliate', 'Partnerships'];

export const checklistTasks: Record<string, string[]> = {
  idea: ['Define customer problem', 'Interview 5 target customers', 'List top competitors', 'Create one-line value proposition'],
  MVP: ['Define MVP features', 'Create landing page', 'Set up analytics', 'Collect beta users'],
  'pre-launch': ['Finalize brand name', 'Prepare launch emails', 'Create social posts', 'Test payment flow'],
  launch: ['Publish website', 'Announce on channels', 'Contact early users', 'Monitor analytics'],
  'post-launch': ['Collect feedback', 'Fix top issues', 'Measure conversion', 'Plan next sprint'],
};

export const legalDisclaimer = 'This is not legal advice. Consult a qualified lawyer before signing any agreement.';

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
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

function localePreferences() {
  try {
    return JSON.parse(localStorage.getItem('uthub_global_locale_preferences') || '{}') as { locale?: string; numberFormat?: NumberFormatMode; currency?: string };
  } catch {
    return {};
  }
}

export function money(value: number, currencyCode?: string) {
  const preferences = localePreferences();
  const currency = getCurrencyByCode(currencyCode || preferences.currency || 'USD').code;
  return formatGlobalCurrency(Number.isFinite(value) ? value : 0, currency, preferences.locale || 'en-US', preferences.numberFormat || 'auto');
}

