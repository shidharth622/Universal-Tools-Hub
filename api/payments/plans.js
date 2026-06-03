import { chooseProvider, getPlans, json, normalizeCountry, normalizeCurrency, priceForPlan, providerAvailability, rateLimit } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-plans', 60, 60_000)) return;

  const url = new URL(req.url || '/', 'http://localhost');
  const country = normalizeCountry(url.searchParams.get('country'));
  const currency = normalizeCurrency(url.searchParams.get('currency'));
  const plans = await Promise.all(getPlans().map(async plan => {
    const price = await priceForPlan(plan, currency);
    return { ...plan, price };
  }));
  const availability = providerAvailability(currency);
  const defaultProvider = chooseProvider({ country, currency });

  return json(res, 200, {
    configured: Boolean(defaultProvider),
    country,
    currency,
    defaultProvider,
    providers: availability,
    message: defaultProvider ? '' : 'Payment is not available in your region yet.',
    plans,
  });
}
