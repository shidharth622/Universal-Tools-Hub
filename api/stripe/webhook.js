import { getStripe, json } from './_utils.js';

async function readRaw(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });

  try {
    const stripe = getStripe();
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) return json(res, 500, { error: 'STRIPE_WEBHOOK_SECRET missing' });

    const signature = req.headers['stripe-signature'];
    const raw = await readRaw(req);
    const event = stripe.webhooks.constructEvent(raw, signature, secret);

    switch (event.type) {
      case 'checkout.session.completed':
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'invoice.payment_succeeded':
      case 'invoice.payment_failed':
        console.log(`[stripe-webhook] ${event.type}`, event.id);
        break;
      default:
        console.log(`[stripe-webhook] ignored ${event.type}`, event.id);
    }

    return json(res, 200, { received: true });
  } catch (e) {
    return json(res, 400, { error: 'Invalid webhook signature' });
  }
}
