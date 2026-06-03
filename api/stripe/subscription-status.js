import { getStripe, json, rateLimit } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'stripe-status', 60, 60_000)) return;

  try {
    const url = new URL(req.url, 'http://localhost');
    const customerId = url.searchParams.get('customerId') || '';
    if (!customerId) return json(res, 200, { active: false });

    const stripe = getStripe();
    const subs = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 10 });
    const active = subs.data.some(s => s.status === 'active' || s.status === 'trialing');
    return json(res, 200, { active });
  } catch (e) {
    return json(res, 200, { active: false });
  }
}
