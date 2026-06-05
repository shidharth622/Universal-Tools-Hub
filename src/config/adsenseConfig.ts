export type AdsensePlacement = 'header' | 'tool' | 'footer' | 'sidebar' | 'in-content';

const ADSENSE_AUTHORITY_ID = 'f08c47fec0942fa0';

function envValue(name: string) {
  return String(((import.meta as any).env?.[name] as string | undefined) || '').trim();
}

export function normalizeAdsensePublisherId(value: string) {
  const cleaned = value.trim();
  if (!cleaned) return '';
  if (/^pub-\d{16}$/.test(cleaned)) return cleaned;
  if (/^ca-pub-\d{16}$/.test(cleaned)) return cleaned.replace(/^ca-/, '');
  if (/^\d{16}$/.test(cleaned)) return `pub-${cleaned}`;
  return cleaned;
}

export function normalizeAdsenseClientId(value: string) {
  const cleaned = value.trim();
  if (!cleaned) return '';
  if (/^ca-pub-\d{16}$/.test(cleaned)) return cleaned;
  if (/^pub-\d{16}$/.test(cleaned)) return `ca-${cleaned}`;
  if (/^\d{16}$/.test(cleaned)) return `ca-pub-${cleaned}`;
  return cleaned;
}

export const ADSENSE_PUBLISHER_ID = normalizeAdsensePublisherId(envValue('VITE_ADSENSE_ID'));
export const ADSENSE_CLIENT_ID = normalizeAdsenseClientId(envValue('VITE_ADSENSE_CLIENT_ID') || envValue('VITE_ADSENSE_ID'));

export const ADSENSE_SLOTS: Record<AdsensePlacement, string> = {
  header: envValue('VITE_ADSENSE_HEADER_SLOT'),
  tool: envValue('VITE_ADSENSE_TOOL_SLOT'),
  footer: envValue('VITE_ADSENSE_FOOTER_SLOT'),
  sidebar: envValue('VITE_ADSENSE_SIDEBAR_SLOT') || envValue('VITE_ADSENSE_TOOL_SLOT'),
  'in-content': envValue('VITE_ADSENSE_TOOL_SLOT'),
};

export const ADSENSE_ADS_TXT_LINE = `google.com, ${ADSENSE_PUBLISHER_ID || 'pub-0000000000000000'}, DIRECT, ${ADSENSE_AUTHORITY_ID}`;

export const ADSENSE_DEFAULT_EXCLUDED_ROUTES = [
  '/admin',
  '/login',
  '/signup',
  '/forgot-password',
  '/verify-email',
  '/checkout',
  '/payment',
  '/payment-success',
  '/payment-failed',
  '/privacy',
  '/terms',
  '/contact',
];

const KNOWN_PLACEHOLDER_SLOTS = new Set([
  '1234567890',
  '1111111111',
  '2222222222',
  '3333333333',
  '4444444444',
  '5555555555',
  '5555511111',
  '5555522222',
  '5555533333',
  '5555544444',
  '5555566666',
  '5656565656',
  '6666666666',
  '7777777777',
  '8888888888',
  '9999999999',
  '1212121212',
]);

export function isAdsenseConfigured(clientId = ADSENSE_CLIENT_ID) {
  return /^ca-pub-\d{16}$/.test(clientId);
}

export function isValidAdsenseSlot(slot: string) {
  return /^\d{8,20}$/.test(slot);
}

export function isPlaceholderAdsenseSlot(slot?: string) {
  if (!slot) return true;
  const cleaned = slot.trim();
  return KNOWN_PLACEHOLDER_SLOTS.has(cleaned) || /^(\d)\1{7,}$/.test(cleaned);
}

export function adsensePlacementSlot(placement: AdsensePlacement, fallbackSlot = '') {
  const managedSlot = fallbackSlot.trim();
  if (managedSlot && !isPlaceholderAdsenseSlot(managedSlot)) return managedSlot;
  return ADSENSE_SLOTS[placement] || ADSENSE_SLOTS['in-content'] || managedSlot;
}

export function isLocalAdsenseHost(hostname = typeof window !== 'undefined' ? window.location.hostname : '') {
  return ['localhost', '127.0.0.1', '::1'].includes(hostname);
}

export function isAdsenseRuntimeAllowed(hostname = typeof window !== 'undefined' ? window.location.hostname : '') {
  return Boolean((import.meta as any).env?.PROD) && !isLocalAdsenseHost(hostname);
}

export function isAdsenseRouteExcluded(pathname: string, excludedRoutes = ADSENSE_DEFAULT_EXCLUDED_ROUTES) {
  return excludedRoutes.some(route => {
    const normalized = route.trim();
    if (!normalized) return false;
    return pathname === normalized || pathname.startsWith(`${normalized}/`);
  });
}
