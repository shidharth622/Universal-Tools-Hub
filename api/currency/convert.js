import { getQuery, handleOptions, json, loadRates, missingCurrencyApiMessage } from './_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const query = getQuery(req);
    const from = String(query.get('from') || 'USD').toUpperCase();
    const to = String(query.get('to') || 'USD').toUpperCase();
    const amount = Number(query.get('amount') || '0');
    if (!Number.isFinite(amount)) return json(res, 400, { error: 'Amount must be a valid number.' });
    const base = process.env.EXCHANGE_RATE_BASE_CURRENCY || 'USD';
    const result = await loadRates(base);
    if (!result.configured) {
      return json(res, 200, { configured: false, message: missingCurrencyApiMessage });
    }
    const fromRate = result.rates[from];
    const toRate = result.rates[to];
    if (!fromRate || !toRate) {
      return json(res, 404, { configured: true, error: 'Exchange rate unavailable for selected currency pair.' });
    }
    const rate = toRate / fromRate;
    return json(res, 200, {
      configured: true,
      from,
      to,
      amount,
      convertedAmount: amount * rate,
      rate,
      base: result.base,
      lastUpdatedAt: result.lastUpdatedAt,
    });
  } catch (error) {
    return json(res, 500, {
      configured: true,
      error: error instanceof Error ? error.message : 'Currency conversion API error.',
    });
  }
}
