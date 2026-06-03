import { json, rateLimit } from '../payments/_utils.js';

function header(req, name) {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value || '';
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'geo-detect', 60, 60_000)) return;

  const country =
    header(req, 'x-vercel-ip-country') ||
    header(req, 'cf-ipcountry') ||
    header(req, 'x-country-code') ||
    process.env.VITE_DEFAULT_COUNTRY ||
    'US';
  const locale = header(req, 'accept-language').split(',')[0] || 'en-US';
  const currencyByCountry = {
    IN: 'INR',
    US: 'USD',
    GB: 'GBP',
    CA: 'CAD',
    AU: 'AUD',
    AE: 'AED',
    SA: 'SAR',
    SG: 'SGD',
    JP: 'JPY',
    KR: 'KRW',
    DE: 'EUR',
    FR: 'EUR',
    BR: 'BRL',
    MX: 'MXN',
    ZA: 'ZAR',
  };
  return json(res, 200, {
    country: String(country).toUpperCase(),
    locale,
    currency: currencyByCountry[String(country).toUpperCase()] || process.env.PAYMENT_DEFAULT_CURRENCY || 'USD',
  });
}
