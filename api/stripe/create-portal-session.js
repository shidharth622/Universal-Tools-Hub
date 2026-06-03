import { getStripe, json, rateLimit, readJson, sanitizeUrl } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'stripe-portal', 20, 60_000)) return;

  try {
    const body = await readJson(req);
    const customerId = typeof body.customerId === 'string' ? body.customerId : '';
    const returnUrl = typeof body.returnUrl === 'string' ? sanitizeUrl(body.returnUrl) : '';
    if (!customerId) return json(res, 400, { error: 'customerId required' });
    if (!returnUrl) return json(res, 400, { error: 'returnUrl required' });

    const stripe = getStripe();
    const session = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: returnUrl });
    return json(res, 200, { url: session.url });
  } catch (e) {
    return json(res, 500, { error: 'Stripe portal failed' });
  }
}
