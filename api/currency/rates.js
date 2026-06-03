import { getQuery, handleOptions, json, loadRates } from './_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const query = getQuery(req);
    const base = query.get('base') || process.env.EXCHANGE_RATE_BASE_CURRENCY || 'USD';
    const result = await loadRates(base);
    return json(res, 200, result);
  } catch (error) {
    return json(res, 500, {
      configured: true,
      rates: {},
      message: error instanceof Error ? error.message : 'Exchange rate API error.',
    });
  }
}
