import { getStripe, json, rateLimit, readJson, sanitizeUrl } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'stripe-checkout', 15, 60_000)) return;

  try {
    const body = await readJson(req);
    const returnUrl = typeof body.returnUrl === 'string' ? sanitizeUrl(body.returnUrl) : '';
    const plan = body.plan === 'yearly' ? 'yearly' : 'monthly';

    const monthlyPrice = process.env.STRIPE_PRICE_ID_MONTHLY;
    const yearlyPrice = process.env.STRIPE_PRICE_ID_YEARLY;
    const priceId = plan === 'yearly' ? yearlyPrice : monthlyPrice;

    if (!returnUrl) return json(res, 400, { error: 'returnUrl required' });
    if (!priceId) return json(res, 500, { error: 'Stripe priceId missing' });

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === 'true' },
      success_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${returnUrl}?canceled=1`,
    });

    return json(res, 200, { url: session.url });
  } catch (e) {
    return json(res, 500, { error: 'Stripe checkout failed' });
  }
}
