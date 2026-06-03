import { globalCurrencies, getCurrencyByCode } from './currencies';
import { parseStoredNumber } from '../utils/currency/localizedMoney';

export const ecommercePlatforms = ['Shopify', 'Amazon', 'Flipkart', 'Etsy', 'eBay', 'WooCommerce', 'own website', 'general marketplace'];

export const productCategories = [
  'fashion',
  'electronics',
  'beauty',
  'home decor',
  'kitchen',
  'pet products',
  'baby products',
  'fitness',
  'digital products',
  'handmade products',
  'jewelry',
  'tools',
  'toys',
  'stationery',
];

export const currencies = globalCurrencies.filter(currency => currency.enabled);

export const launchChecklistTasks = [
  'Validate product demand and target customer',
  'Finalize product photos and lifestyle images',
  'Write product title, description, bullets, and FAQ',
  'Set profitable pricing and compare competitor positioning',
  'Confirm inventory, SKU, barcode, and reorder point',
  'Configure shipping zones, packaging, and handling process',
  'Publish return, refund, and shipping policies',
  'Add product SEO title, meta description, tags, and image alt text',
  'Prepare launch email, social posts, and ad creatives',
  'Test checkout, payment, tax, and order confirmation flow',
  'Monitor reviews, returns, conversion rate, and inventory after launch',
];

export const storeAuditTasks = [
  'Product titles include clear keywords and differentiators',
  'Product descriptions explain benefits, specs, and use cases',
  'Product images are clear, fast-loading, and consistent',
  'Image alt text describes product and primary keyword',
  'Pricing, variants, offers, and stock status are easy to understand',
  'Shipping policy is visible before checkout',
  'Return policy is clear and easy to find',
  'Trust signals such as reviews, contact details, and secure payment notes are visible',
  'Mobile product page layout is easy to scan',
  'Checkout flow is clear and avoids surprise fees',
  'Contact information and support expectations are easy to find',
  'Reviews, testimonials, or social proof appear on product pages',
  'SEO title and meta description are written for important pages',
  'FAQ section answers common objections and buying questions',
];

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

export function slugify(input: string) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function splitList(input = '') {
  return input.split(/\n|,/).map(item => item.trim()).filter(Boolean);
}

export function moneySymbol(currency = 'USD') {
  const code = getCurrencyByCode(currency).code;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: code }).formatToParts(0).find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

export function toNumber(value: string | number | undefined, fallback = 0) {
  return parseStoredNumber(value, fallback);
}


