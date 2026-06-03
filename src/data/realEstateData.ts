import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const realEstateCurrencies = globalCurrencies.filter(currency => currency.enabled);

export const realEstateEstimateDisclaimer =
  'This tool provides estimates for informational purposes only. Real estate prices, taxes, stamp duty, registration fees, loan rates, and legal rules vary by location and situation. Please verify results with a bank, government source, real estate professional, CA, or lawyer before making decisions.';

export const realEstateLegalDisclaimer =
  'This is a general template/checklist and not legal advice. Consult a qualified lawyer before using or signing any document.';

export const constructionQualityMultipliers: Record<string, number> = {
  basic: 0.9,
  standard: 1,
  premium: 1.25,
  luxury: 1.6,
};

export const propertyTypes = ['apartment', 'house', 'villa', 'office', 'shop', 'land', 'farmhouse', 'warehouse'];

export const areaToSqFt: Record<string, number> = {
  'sq ft': 1,
  'sq meter': 10.7639,
  'sq yard': 9,
  acre: 43560,
  hectare: 107639.104,
  bigha: 27225,
  guntha: 1089,
  cent: 435.6,
  ground: 2400,
};

export const propertyInspectionTasks = [
  'Check wall cracks, seepage, settlement signs, and visible structural damage',
  'Test water pressure, drainage flow, taps, flushes, and leakage points',
  'Inspect electrical switches, wiring condition, earthing, MCB, and power backup',
  'Check ventilation, natural light, room layout, and usable space',
  'Inspect doors, windows, locks, grills, and balcony safety',
  'Check flooring, tiles, paint condition, damp spots, and ceiling finish',
  'Review fire safety, lift safety, CCTV, entry access, and emergency exits',
  'Verify title papers, approvals, tax receipts, NOC, and occupancy certificate where applicable',
  'Inspect society rules, parking, common areas, waste management, and maintenance charges',
  'Review nearby transport, schools, hospitals, markets, noise, and flood risk',
  'Estimate near-term repairs, appliance condition, and recurring maintenance',
  'Check amenities, water supply, internet availability, and utility connections',
];

export const tenantScreeningTasks: Record<string, string[]> = {
  basic: [
    'Collect identity proof and current address proof',
    'Record employment or income source details',
    'Confirm security deposit amount and payment mode',
    'Prepare rental agreement draft for legal review',
    'Collect emergency contact details',
  ],
  standard: [
    'Collect identity proof and current address proof',
    'Verify employment, income proof, or business proof',
    'Speak with previous landlord or reference where practical',
    'Confirm security deposit, rent due date, and payment method',
    'Prepare rental agreement draft for legal review',
    'Create move-in condition report with photos',
    'Collect emergency contact details',
  ],
  detailed: [
    'Collect identity proof and current address proof',
    'Verify employment, income proof, business proof, or guarantor details',
    'Speak with previous landlord or reference where practical',
    'Review tenant type, occupancy count, pets, and usage restrictions',
    'Confirm security deposit, rent due date, late fee, and payment method',
    'Prepare rental agreement draft for legal review',
    'Complete police verification if applicable in your location',
    'Create move-in condition report with photos and meter readings',
    'Collect emergency contact details',
  ],
};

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


