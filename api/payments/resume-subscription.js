import { getStripe, json, rateLimit, readJson, verifyEntitlement } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-resume-subscription', 15, 60_000)) return;
  try {
    const body = await readJson(req);
    const payload = verifyEntitlement(body.access || '');
    if (!payload?.subscriptionId) return json(res, 400, { error: 'Active Stripe subscription access required.' });
    const stripe = getStripe();
    const sub = await stripe.subscriptions.update(payload.subscriptionId, { cancel_at_period_end: false });
    return json(res, 200, { provider: 'stripe', status: sub.status, cancelAtPeriodEnd: sub.cancel_at_period_end });
  } catch {
    return json(res, 500, { error: 'Subscription resume failed' });
  }
}
