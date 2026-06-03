import crypto from 'node:crypto';
import { getStripe, json, rateLimit, readJson, sanitizeUrl } from '../stripe/_utils.js';
import { loadRates } from '../currency/_utils.js';

export { getStripe, json, rateLimit, readJson, sanitizeUrl };

const ZERO_DECIMAL = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'ISK', 'JPY', 'KMF', 'KRW', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF']);
const THREE_DECIMAL = new Set(['BHD', 'JOD', 'KWD', 'OMR', 'TND']);
const STRIPE_CURRENCIES = new Set('USD EUR GBP INR AED SAR CAD AUD SGD JPY CNY CHF NZD ZAR BRL MXN KRW IDR THB MYR PHP HKD SEK NOK DKK PLN CZK HUF TRY ILS EGP NGN KES GHS ARS CLP COP PEN VND TWD QAR KWD BHD OMR JOD MAD RON UAH ISK'.split(' '));
const PAYPAL_CURRENCIES = new Set('AUD BRL CAD CNY CZK DKK EUR HKD HUF ILS JPY MYR MXN TWD NZD NOK PHP PLN GBP SGD SEK CHF THB USD'.split(' '));
const STATIC_USD_RATES = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83,
  PKR: 278,
  BDT: 117,
  NPR: 133,
  LKR: 300,
  AED: 3.67,
  SAR: 3.75,
  CAD: 1.36,
  AUD: 1.52,
  SGD: 1.34,
  JPY: 157,
  CNY: 7.24,
  CHF: 0.9,
  NZD: 1.65,
  ZAR: 18.2,
  BRL: 5.2,
  MXN: 17,
  RUB: 89,
  KRW: 1370,
  IDR: 16200,
  THB: 36.5,
  MYR: 4.7,
  PHP: 58,
  HKD: 7.8,
  SEK: 10.5,
  NOK: 10.7,
  DKK: 6.86,
  PLN: 4.0,
  CZK: 22.8,
  HUF: 360,
  TRY: 32.5,
  ILS: 3.7,
  EGP: 48,
  NGN: 1500,
  KES: 129,
  GHS: 15,
  ARS: 900,
  CLP: 920,
  COP: 3900,
  PEN: 3.75,
  VND: 25400,
  TWD: 32.3,
  QAR: 3.64,
  KWD: 0.31,
  BHD: 0.38,
  OMR: 0.39,
  JOD: 0.71,
  MAD: 10,
  RON: 4.58,
  UAH: 40,
  ISK: 139,
};

export function env(name, fallback = '') {
  const value = process.env[name];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

export function numberEnv(name, fallback) {
  const raw = env(name);
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

export function normalizeCurrency(value, fallback = env('PAYMENT_DEFAULT_CURRENCY', 'USD')) {
  return String(value || fallback || 'USD').trim().toUpperCase();
}

export function normalizeCountry(value) {
  return String(value || env('VITE_DEFAULT_COUNTRY', 'US') || 'US').trim().toUpperCase();
}

export function getRazorpayConfig() {
  const keyId = env('RAZORPAY_KEY_ID', env('VITE_RAZORPAY_KEY_ID'));
  const keySecret = env('RAZORPAY_KEY_SECRET');
  const errors = [];

  if (!keyId || !keySecret) errors.push('Razorpay env missing');
  if (keyId && !/^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId)) {
    errors.push('RAZORPAY_KEY_ID must look like rzp_test_... or rzp_live_...');
  }
  if (keySecret && /^rzp_(test|live)_/.test(keySecret)) {
    errors.push('RAZORPAY_KEY_SECRET must be the secret value from Razorpay, not the key id.');
  }
  if (keyId && keySecret && keyId === keySecret) {
    errors.push('RAZORPAY_KEY_SECRET cannot be the same as RAZORPAY_KEY_ID.');
  }

  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret && errors.length === 0),
    errors,
  };
}

export function assertRazorpayConfig() {
  const config = getRazorpayConfig();
  if (!config.configured) throw new Error(config.errors[0] || 'Razorpay env missing');
  return config;
}

export function razorpayPlanIdForPlan(plan) {
  const checkoutPlan = String(plan?.checkoutPlan || '').toLowerCase();
  if (checkoutPlan === 'yearly') return env('RAZORPAY_PLAN_ID_YEARLY');
  if (checkoutPlan === 'business') return env('RAZORPAY_PLAN_ID_BUSINESS');
  return env('RAZORPAY_PLAN_ID_MONTHLY', env('RAZORPAY_PLAN_ID_PRO'));
}

export function currencyDigits(currency) {
  const code = normalizeCurrency(currency);
  if (ZERO_DECIMAL.has(code)) return 0;
  if (THREE_DECIMAL.has(code)) return 3;
  return 2;
}

export function toMinorUnits(amount, currency) {
  const digits = currencyDigits(currency);
  return Math.max(0, Math.round(Number(amount || 0) * 10 ** digits));
}

export function fromMinorUnits(amount, currency) {
  const digits = currencyDigits(currency);
  return Number(amount || 0) / 10 ** digits;
}

export function formatDecimalAmount(amount, currency) {
  return Number(amount || 0).toFixed(currencyDigits(currency));
}

export function getPlans() {
  const monthly = numberEnv('PAYMENT_PRO_MONTHLY_USD', numberEnv('VITE_PREMIUM_MONTHLY_USD', 4.99));
  const yearly = numberEnv('PAYMENT_PRO_YEARLY_USD', numberEnv('VITE_PREMIUM_YEARLY_USD', 39.99));
  const business = numberEnv('PAYMENT_BUSINESS_MONTHLY_USD', 19.99);
  const lifetime = numberEnv('PAYMENT_LIFETIME_USD', 0);
  return [
    {
      id: 'free',
      checkoutPlan: 'free',
      name: 'Free',
      interval: 'free',
      basePriceUSD: 0,
      features: ['Ads enabled', 'Copy/download ad gate', 'Free tools access'],
      isActive: true,
    },
    {
      id: 'pro-monthly',
      checkoutPlan: 'monthly',
      name: 'Pro Monthly',
      interval: 'monthly',
      basePriceUSD: monthly,
      features: ['No ads', 'No copy/download ad gate', 'Premium tools access', 'Billing history'],
      isActive: true,
    },
    {
      id: 'pro-yearly',
      checkoutPlan: 'yearly',
      name: 'Pro Yearly',
      interval: 'yearly',
      basePriceUSD: yearly,
      features: ['No ads', 'No copy/download ad gate', 'Premium tools access', 'Yearly discount'],
      isActive: true,
    },
    {
      id: 'business-monthly',
      checkoutPlan: 'business',
      name: 'Business Monthly',
      interval: 'monthly',
      basePriceUSD: business,
      features: ['No ads', '100 AI videos/day', 'Commercial AI Video Studio workflows', 'Higher history limits', 'Admin analytics'],
      isActive: business > 0,
    },
    {
      id: 'lifetime',
      checkoutPlan: 'lifetime',
      name: 'Lifetime',
      interval: 'lifetime',
      basePriceUSD: lifetime,
      features: ['No ads', 'No copy/download ad gate', 'Lifetime premium access'],
      isActive: lifetime > 0,
    },
  ].filter(plan => plan.isActive);
}

export function getPlan(input = 'monthly') {
  const wanted = String(input || 'monthly').toLowerCase();
  const plan = getPlans().find(item => item.checkoutPlan === wanted || item.id === wanted);
  return plan || getPlans().find(item => item.checkoutPlan === 'monthly');
}

export function providerAvailability(currencyInput = 'USD') {
  const currency = normalizeCurrency(currencyInput);
  return {
    stripe: Boolean(env('STRIPE_SECRET_KEY')) && STRIPE_CURRENCIES.has(currency),
    razorpay: getRazorpayConfig().configured && currency === 'INR',
    paypal: Boolean(env('PAYPAL_CLIENT_ID') && env('PAYPAL_CLIENT_SECRET')) && PAYPAL_CURRENCIES.has(currency),
  };
}

export function chooseProvider({ requestedProvider, country, currency }) {
  const requested = String(requestedProvider || env('PAYMENT_PROVIDER', 'auto') || 'auto').toLowerCase();
  const availability = providerAvailability(currency);
  if (requested !== 'auto' && availability[requested]) return requested;
  if (normalizeCountry(country) === 'IN' && availability.razorpay) return 'razorpay';
  if (availability.stripe) return 'stripe';
  if (availability.paypal) return 'paypal';
  return '';
}

export async function priceForPlan(plan, currencyInput) {
  const fallbackCurrency = normalizeCurrency(env('PAYMENT_DEFAULT_CURRENCY', 'USD'));
  const requestedCurrency = normalizeCurrency(currencyInput, fallbackCurrency);
  if (!plan || plan.basePriceUSD <= 0) {
    return {
      amount: 0,
      currency: requestedCurrency,
      minorAmount: 0,
      source: 'free',
      requestedCurrency,
    };
  }
  if (requestedCurrency === 'USD') {
    return {
      amount: plan.basePriceUSD,
      currency: 'USD',
      minorAmount: toMinorUnits(plan.basePriceUSD, 'USD'),
      source: 'base',
      requestedCurrency,
    };
  }
  try {
    const rates = await loadRates('USD');
    const targetRate = rates.configured ? rates.rates?.[requestedCurrency] : null;
    if (targetRate && Number.isFinite(targetRate)) {
      const digits = currencyDigits(requestedCurrency);
      const amount = Number((plan.basePriceUSD * targetRate).toFixed(digits));
      return {
        amount,
        currency: requestedCurrency,
        minorAmount: toMinorUnits(amount, requestedCurrency),
        source: 'exchange-rate',
        rate: targetRate,
        requestedCurrency,
        lastUpdatedAt: rates.lastUpdatedAt,
      };
    }
  } catch {
    // Use a static display fallback below so country/currency selectors still feel local.
  }
  const staticRate = STATIC_USD_RATES[requestedCurrency];
  if (staticRate && Number.isFinite(staticRate)) {
    const digits = currencyDigits(requestedCurrency);
    const amount = Number((plan.basePriceUSD * staticRate).toFixed(digits));
    return {
      amount,
      currency: requestedCurrency,
      minorAmount: toMinorUnits(amount, requestedCurrency),
      source: 'static-fallback',
      rate: staticRate,
      requestedCurrency,
    };
  }

  const fallbackAmount = plan.basePriceUSD;
  return {
    amount: fallbackAmount,
    currency: fallbackCurrency,
    minorAmount: toMinorUnits(fallbackAmount, fallbackCurrency),
    source: 'fallback',
    requestedCurrency,
  };
}

export function addQueryParams(url, params) {
  const parsed = new URL(url);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') parsed.searchParams.set(key, String(value));
  });
  return parsed.toString();
}

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

function entitlementSecret() {
  return env('PAYMENT_ENTITLEMENT_SECRET') || env('JWT_SECRET');
}

export function entitlementExpiry(plan) {
  const now = Date.now();
  if (plan?.interval === 'yearly') return now + 370 * 24 * 60 * 60 * 1000;
  if (plan?.interval === 'lifetime') return now + 100 * 365 * 24 * 60 * 60 * 1000;
  return now + 32 * 24 * 60 * 60 * 1000;
}

export function signEntitlement(payload) {
  const secret = entitlementSecret();
  if (!secret) return '';
  const body = base64url(JSON.stringify({ ...payload, issuedAt: Date.now() }));
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyEntitlement(token) {
  const secret = entitlementSecret();
  if (!secret || !token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  if (Buffer.byteLength(sig || '') !== Buffer.byteLength(expected)) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (payload.expiresAt && Date.now() > Number(payload.expiresAt)) return null;
  return payload;
}

export function createVerifiedEntitlement({ provider, userId, plan, customerId, subscriptionId, paymentId, orderId, currency, amount }) {
  return signEntitlement({
    provider,
    userId: userId || '',
    planId: plan?.id || '',
    interval: plan?.interval || '',
    status: 'active',
    customerId: customerId || '',
    subscriptionId: subscriptionId || '',
    paymentId: paymentId || '',
    orderId: orderId || '',
    currency: currency || '',
    amount: amount || 0,
    expiresAt: entitlementExpiry(plan),
  });
}

export async function paypalAccessToken() {
  const clientId = env('PAYPAL_CLIENT_ID');
  const clientSecret = env('PAYPAL_CLIENT_SECRET');
  if (!clientId || !clientSecret) throw new Error('PayPal env missing');
  const baseUrl = paypalBaseUrl();
  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error_description || data?.message || 'PayPal token request failed');
  return data.access_token;
}

export function paypalBaseUrl() {
  return env('PAYPAL_MODE', 'sandbox') === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
}

export async function readRaw(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export function errorMessage(error, fallback = 'Payment request failed') {
  return error instanceof Error ? error.message : fallback;
}
