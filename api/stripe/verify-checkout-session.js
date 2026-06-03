import { getStripe, json, rateLimit } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'stripe-verify', 30, 60_000)) return;

  try {
    const url = new URL(req.url, 'http://localhost');
    const sessionId = url.searchParams.get('session_id') || '';
    if (!sessionId) return json(res, 400, { customerId: null });

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') return json(res, 200, { customerId: null });
    if (!session.customer) return json(res, 200, { customerId: null });

    return json(res, 200, { customerId: String(session.customer) });
  } catch (e) {
    return json(res, 200, { customerId: null });
  }
}
