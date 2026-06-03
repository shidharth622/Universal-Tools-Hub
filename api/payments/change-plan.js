import { env, getStripe, json, rateLimit, readJson, verifyEntitlement } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-change-plan', 10, 60_000)) return;
  try {
    const body = await readJson(req);
    const payload = verifyEntitlement(body.access || '');
    if (!payload?.subscriptionId) return json(res, 400, { error: 'Active Stripe subscription access required.' });
    const priceId = body.plan === 'yearly' ? env('STRIPE_PRICE_ID_YEARLY') : env('STRIPE_PRICE_ID_MONTHLY');
    if (!priceId) return json(res, 400, { error: 'Target Stripe price id missing.' });
    const stripe = getStripe();
    const current = await stripe.subscriptions.retrieve(payload.subscriptionId);
    const itemId = current.items.data[0]?.id;
    if (!itemId) return json(res, 400, { error: 'Subscription item missing.' });
    const sub = await stripe.subscriptions.update(payload.subscriptionId, {
      proration_behavior: 'create_prorations',
      items: [{ id: itemId, price: priceId }],
    });
    return json(res, 200, { provider: 'stripe', status: sub.status, subscriptionId: sub.id });
  } catch {
    return json(res, 500, { error: 'Subscription plan change failed' });
  }
}
