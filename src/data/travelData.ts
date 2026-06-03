import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const travelCurrencies = globalCurrencies.filter(currency => currency.enabled);

export const travelDisclaimer =
  'This tool provides estimates and planning templates for informational purposes only. Travel costs, visa rules, weather, transport availability, hotel prices, exchange rates, and local regulations can change. Always verify with official sources before booking or traveling.';

export const visaDisclaimer =
  'This checklist is not immigration or legal advice. Visa rules vary by country, nationality, and travel purpose. Always verify requirements on official embassy/government websites.';

export const liveDataDisclaimer =
  'Live travel data requires backend/API integration. Without API connection, this tool uses manual input or local planning templates.';

export const packingChecklistData: Record<string, string[]> = {
  beach: ['swimwear', 'sunscreen', 'sunglasses', 'hat', 'towel', 'flip-flops', 'waterproof pouch', 'extra clothes', 'water bottle'],
  mountain: ['warm layers', 'jacket', 'trek shoes', 'gloves', 'medicines', 'sunscreen', 'power bank', 'raincoat', 'ID proof'],
  city: ['comfortable shoes', 'day bag', 'charger', 'city map/offline notes', 'outfits', 'toiletries', 'ID proof', 'wallet/cards'],
  international: ['passport', 'visa', 'tickets', 'insurance', 'forex/card', 'power adapter', 'hotel booking', 'document copies'],
  business: ['laptop', 'charger', 'business cards', 'formal outfits', 'presentation', 'meeting documents', 'receipts folder'],
  honeymoon: ['couple outfits', 'dinner wear', 'camera', 'travel documents', 'romantic activity notes', 'medicine kit', 'chargers'],
  family: ['kids clothes', 'snacks', 'medicine kit', 'documents', 'entertainment', 'wet wipes', 'chargers', 'comfort items'],
  solo: ['ID proof', 'cash/card split', 'power bank', 'safety contacts', 'medicine', 'light clothes', 'lock', 'offline maps note'],
  camping: ['tent', 'sleeping bag', 'mat', 'torch', 'first aid', 'water', 'food', 'stove', 'navigation', 'rain gear'],
  pilgrimage: ['comfortable clothes', 'ID proof', 'ritual items', 'medicines', 'water bottle', 'simple footwear', 'cash', 'shawl'],
  'road trip': ['license', 'vehicle papers', 'FASTag/toll cash', 'snacks', 'water', 'first aid', 'phone mount', 'charger', 'spare key'],
};

export const destinationIdeasData: Record<string, string[]> = {
  India: ['Goa - beaches and food', 'Jaipur - heritage and shopping', 'Rishikesh - adventure and spiritual break', 'Kerala - backwaters and nature', 'Manali - mountains and cafes'],
  Asia: ['Bali - beaches and honeymoon stays', 'Thailand - budget-friendly islands', 'Singapore - family city break', 'Vietnam - food and culture', 'Dubai - shopping and experiences'],
  Europe: ['Paris - romantic city trip', 'Switzerland - scenic mountain travel', 'Italy - food and history', 'Greece - islands and views', 'Prague - budget-friendly Europe'],
  global: ['Maldives - luxury beach escape', 'Japan - culture and city travel', 'New Zealand - adventure trip', 'Turkey - history and food', 'South Africa - wildlife and road trips'],
};

export const itineraryTemplatesData: Record<string, string[]> = {
  relaxed: ['slow breakfast', 'one major attraction', 'long lunch break', 'sunset viewpoint', 'early dinner'],
  balanced: ['morning sightseeing', 'local lunch', 'museum/market', 'cafe break', 'evening walk'],
  packed: ['sunrise stop', 'two morning attractions', 'quick lunch', 'afternoon tour', 'night market'],
  budget: ['free walking area', 'public transport route', 'local food stop', 'low-cost attraction', 'self-guided evening'],
  luxury: ['late breakfast', 'private experience', 'fine lunch', 'spa/curated shopping', 'signature dinner'],
  family: ['easy breakfast', 'kid-friendly attraction', 'rest break', 'safe evening activity', 'early dinner'],
  couple: ['scenic morning', 'couple photo spot', 'romantic lunch', 'sunset activity', 'dinner date'],
  adventure: ['early start', 'outdoor activity', 'energy snack break', 'viewpoint/trek', 'recovery dinner'],
};

export const visaChecklistData: Record<string, string[]> = {
  tourist: ['valid passport', 'passport photos', 'visa application form', 'travel itinerary', 'flight reservation', 'hotel booking', 'bank statement', 'travel insurance', 'cover letter'],
  business: ['valid passport', 'business invitation letter', 'employment/business proof', 'bank statement', 'travel itinerary', 'hotel booking', 'insurance', 'company cover letter'],
  student: ['valid passport', 'admission letter', 'fee receipt', 'financial proof', 'academic records', 'insurance', 'accommodation proof', 'sponsor documents if applicable'],
  work: ['valid passport', 'job offer/work permit', 'employment documents', 'qualification proof', 'financial proof', 'insurance', 'police/medical docs if required'],
  transit: ['valid passport', 'onward ticket', 'destination visa if required', 'short stay proof', 'travel insurance'],
  'family visit': ['valid passport', 'invitation letter', 'host ID/status proof', 'relationship proof', 'bank statement', 'travel itinerary', 'insurance'],
};

export const hotelChecklistData = [
  'Location and neighborhood safety reviewed',
  'Recent guest reviews checked',
  'Cancellation policy understood',
  'Check-in/check-out timing confirmed',
  'Taxes, resort fees, and hidden charges checked',
  'Breakfast and meal inclusions confirmed',
  'Parking/Wi-Fi/AC preferences verified',
  'Distance from attractions, airport, or station checked',
  'Room size and bed type reviewed',
  'Payment and ID requirements confirmed',
];

export const travelInsuranceChecklistData = [
  'Medical coverage amount checked',
  'Emergency evacuation included if needed',
  'Trip cancellation/interruption reviewed',
  'Baggage loss and delay coverage checked',
  'Flight delay coverage reviewed',
  'Adventure sports terms checked',
  'Pre-existing condition terms read',
  'Claim process and documents noted',
  'Exclusions reviewed carefully',
  'Emergency helpline saved offline',
];

export const photoShotListData = [
  'arrival and first view',
  'landmark wide shot',
  'local food close-up',
  'street or market candid',
  'sunrise or sunset frame',
  'hotel/transport memory',
  'group/couple portrait',
  'detail shot of tickets/maps',
  'golden hour reel clip',
  'final goodbye shot',
];

export const travelMealData: Record<string, string[]> = {
  vegetarian: ['thepla/roti rolls', 'fruit', 'nuts', 'poha cups', 'curd rice', 'sandwiches'],
  vegan: ['fruit', 'nuts', 'peanut butter sandwich', 'protein bars', 'roasted chana', 'salad wraps'],
  Jain: ['dry snacks', 'fruit', 'thepla without root vegetables', 'khakhra', 'plain rice meal'],
  'high protein': ['protein bars', 'boiled chana', 'paneer/tofu wraps', 'nuts', 'yogurt where suitable'],
  normal: ['sandwiches', 'fruit', 'snacks', 'ready meals', 'tea/coffee sachets', 'water'],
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


