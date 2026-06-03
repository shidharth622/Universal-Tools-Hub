const cache = new Map();

export const missingCurrencyApiMessage = 'Live exchange rate API is not configured. Please enter manual rate or add API key in backend .env.';

export function applyHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
}

export function json(res, statusCode, body) {
  applyHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export function handleOptions(req, res) {
  if (req.method === 'OPTIONS') {
    applyHeaders(res);
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function getQuery(req) {
  return new URL(req.url || '/', 'http://localhost').searchParams;
}

function cacheMinutes() {
  const value = Number(process.env.EXCHANGE_RATE_CACHE_MINUTES || 60);
  return Number.isFinite(value) && value > 0 ? value : 60;
}

function normalizeRates(data) {
  const candidates = [
    data?.rates,
    data?.conversion_rates,
    data?.data?.rates,
    data?.data,
    data?.result?.rates,
  ];
  const source = candidates.find(item => item && typeof item === 'object');
  if (!source) return {};
  return Object.fromEntries(
    Object.entries(source)
      .map(([code, rate]) => [String(code).toUpperCase(), Number(rate)])
      .filter(([, rate]) => Number.isFinite(rate) && rate > 0),
  );
}

function providerUrl(base) {
  const raw = process.env.EXCHANGE_RATE_API_URL || '';
  const key = process.env.EXCHANGE_RATE_API_KEY || '';
  if (!raw.trim()) return '';
  if (raw.includes('{base}') || raw.includes('{key}')) {
    return raw
      .replaceAll('{base}', encodeURIComponent(base))
      .replaceAll('{key}', encodeURIComponent(key));
  }
  const url = new URL(raw);
  if (!url.searchParams.has('base')) url.searchParams.set('base', base);
  if (key && !url.searchParams.has('apikey') && !url.searchParams.has('api_key') && !url.searchParams.has('access_key')) {
    url.searchParams.set('apikey', key);
  }
  return url.toString();
}

export async function loadRates(baseInput = process.env.EXCHANGE_RATE_BASE_CURRENCY || 'USD') {
  const base = String(baseInput || 'USD').toUpperCase();
  const url = providerUrl(base);
  if (!url) {
    return { configured: false, base, rates: {}, message: missingCurrencyApiMessage };
  }
  const key = `rates:${base}`;
  const current = cache.get(key);
  if (current && Date.now() - current.loadedAt < cacheMinutes() * 60_000) {
    return { configured: true, base, rates: current.rates, lastUpdatedAt: current.lastUpdatedAt, cached: true };
  }
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || data?.error?.message || 'Exchange rate provider request failed.');
  }
  const rates = normalizeRates(data);
  if (!rates[base]) rates[base] = 1;
  if (!Object.keys(rates).length) throw new Error('Exchange rate provider returned no usable rates.');
  const lastUpdatedAt = data?.time_last_update_utc || data?.date || data?.timestamp || new Date().toISOString();
  cache.set(key, { rates, lastUpdatedAt, loadedAt: Date.now() });
  return { configured: true, base, rates, lastUpdatedAt, cached: false };
}
