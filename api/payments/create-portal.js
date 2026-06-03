import { getStripe, json, rateLimit, readJson, sanitizeUrl, verifyEntitlement } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-portal', 20, 60_000)) return;

  try {
    const body = await readJson(req);
    const payload = verifyEntitlement(body.access || '') || {};
    const customerId = payload.customerId || body.customerId || '';
    const returnUrl = sanitizeUrl(String(body.returnUrl || ''));
    if (!customerId) return json(res, 400, { error: 'customerId required' });
    const stripe = getStripe();
    const session = await stripe.billingPortal.sessions.create({ customer: customerId, return_url: returnUrl });
    return json(res, 200, { provider: 'stripe', url: session.url });
  } catch {
    return json(res, 500, { error: 'Billing portal failed' });
  }
}
