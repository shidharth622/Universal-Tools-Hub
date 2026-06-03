import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const weddingCurrencies = globalCurrencies.filter(currency => currency.enabled);

export const weddingDisclaimer =
  'This tool uses local templates, formulas, and browser storage only. RSVP saving, email/SMS/WhatsApp sending, QR tracking, image generation, public wedding websites, and cloud guest lists require backend/API integration.';

export const weddingEvents = ['engagement', 'mehndi', 'haldi', 'sangeet', 'mandap', 'wedding', 'reception', 'dinner', 'garba', 'grah shanti'];

export const venueChecklist = [
  'Capacity fits expected guest count',
  'Parking and valet options confirmed',
  'Catering rules and outside food policy reviewed',
  'Decoration, mandap, and stage restrictions checked',
  'Sound/music permission and timing limits confirmed',
  'AC, backup power, and lighting checked',
  'Rooms/stay and changing area availability reviewed',
  'Washrooms are clean and sufficient',
  'Stage/mandap space fits ceremony needs',
  'Payment terms and inclusions documented',
  'Cancellation terms reviewed',
  'Accessibility and elder-friendly movement checked',
  'Fire/safety and emergency exits verified',
  'Nearby transport and accommodation options noted',
];

export const planningChecklist = [
  'Finalize wedding date and major ceremonies',
  'Create guest list and rough headcount',
  'Book venue and key vendors',
  'Plan budget and expense split',
  'Finalize invitation wording and card content',
  'Create RSVP process and guest communication plan',
  'Book photographer and prepare shot list',
  'Plan menu with caterer',
  'Finalize outfits, jewelry, and grooming',
  'Prepare packing checklist and emergency kit',
  'Confirm event schedule and vendor arrival times',
  'Share venue map and final reminders',
];

export const photoShotList = [
  'Bride/groom getting ready',
  'Outfit, jewelry, invitation, rings, and detail shots',
  'Family portraits from both sides',
  'Couple portraits',
  'Mehndi and haldi candid moments',
  'Sangeet performances and guest reactions',
  'Mandap and ritual close-ups',
  'Entry shots',
  'Garland/vows/phere/key ceremony moments',
  'Reception stage portraits',
  'Decor, food, venue, and wide shots',
  'Group photos with friends',
];

export const packingItems = [
  'Event outfits and backups',
  'Jewelry and accessories',
  'Shoes and comfort footwear',
  'Makeup/grooming kit',
  'Identity documents and booking confirmations',
  'Medicines and personal care',
  'Phone charger and power bank',
  'Ritual items and envelopes',
  'Emergency sewing/safety kit',
  'Gifts and return gifts',
  'Travel tickets and hotel details',
];

export const menuData: Record<string, string[]> = {
  Gujarati: ['khaman', 'patra', 'undhiyu', 'dal dhokli', 'rotli', 'khichdi kadhi', 'shrikhand', 'chaas'],
  Punjabi: ['paneer tikka', 'dal makhani', 'chole', 'naan', 'jeera rice', 'lassi', 'gulab jamun'],
  'South Indian': ['idli', 'dosa', 'sambar', 'rasam', 'curd rice', 'payasam', 'filter coffee'],
  'North Indian': ['chaat', 'paneer sabzi', 'dal tadka', 'biryani', 'naan', 'raita', 'jalebi'],
  Jain: ['jain starters', 'jain sabzi', 'puri', 'dal', 'rice', 'fruit dessert'],
  vegetarian: ['salad', 'starter', 'main course', 'bread', 'rice', 'sweet', 'drink'],
  mixed: ['welcome drink', 'starter counter', 'main buffet', 'live counter', 'dessert bar'],
};

export const colorPalettes: Record<string, string[]> = {
  royal: ['#7f1d1d', '#d4af37', '#fff7ed', '#1f2937'],
  pastel: ['#f9a8d4', '#fde68a', '#bfdbfe', '#ffffff'],
  floral: ['#be123c', '#fbcfe8', '#86efac', '#fff1f2'],
  luxury: ['#111827', '#d4af37', '#f8fafc', '#7c2d12'],
  'traditional Indian': ['#b91c1c', '#f59e0b', '#16a34a', '#fff7ed'],
  Gujarati: ['#dc2626', '#facc15', '#22c55e', '#2563eb'],
  beach: ['#0ea5e9', '#fef3c7', '#14b8a6', '#ffffff'],
  night: ['#111827', '#6366f1', '#fbbf24', '#f8fafc'],
  minimal: ['#111827', '#f3f4f6', '#ffffff', '#d1d5db'],
};

export const cardSizes: Record<string, Record<string, string>> = {
  'digital WhatsApp': { pixels: '1080 x 1350 px', inches: '3.6 x 4.5 in', mm: '91 x 114 mm' },
  'Instagram story': { pixels: '1080 x 1920 px', inches: '3.6 x 6.4 in', mm: '91 x 163 mm' },
  'Instagram post': { pixels: '1080 x 1080 px', inches: '3.6 x 3.6 in', mm: '91 x 91 mm' },
  'print card': { pixels: '1500 x 2100 px at 300 DPI', inches: '5 x 7 in', mm: '127 x 178 mm' },
  A5: { pixels: '1748 x 2480 px at 300 DPI', inches: '5.83 x 8.27 in', mm: '148 x 210 mm' },
  A6: { pixels: '1240 x 1748 px at 300 DPI', inches: '4.13 x 5.83 in', mm: '105 x 148 mm' },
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


