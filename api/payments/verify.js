import crypto from 'node:crypto';
import {
  assertRazorpayConfig,
  createVerifiedEntitlement,
  env,
  errorMessage,
  getPlan,
  getStripe,
  json,
  normalizeCurrency,
  paypalAccessToken,
  paypalBaseUrl,
  rateLimit,
  readJson,
} from './_utils.js';

function query(req) {
  return new URL(req.url || '/', 'http://localhost').searchParams;
}

async function verifyStripe(sessionId, userId) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const plan = getPlan(session.metadata?.checkoutPlan || session.metadata?.planId || 'monthly');
  const paid = session.payment_status === 'paid' || session.status === 'complete';
  if (!paid) return { active: false, provider: 'stripe', message: 'Stripe checkout is not paid yet.' };
  let subscription = null;
  if (session.subscription) {
    subscription = await stripe.subscriptions.retrieve(String(session.subscription)).catch(() => null);
  }
  const accessToken = createVerifiedEntitlement({
    provider: 'stripe',
    userId,
    plan,
    customerId: String(session.customer || ''),
    subscriptionId: String(session.subscription || ''),
    paymentId: String(session.payment_intent || session.id),
    currency: String(session.currency || '').toUpperCase(),
    amount: session.amount_total ? session.amount_total / 100 : 0,
  });
  return {
    active: true,
    provider: 'stripe',
    plan: plan.checkoutPlan,
    customerId: session.customer ? String(session.customer) : null,
    subscriptionId: session.subscription ? String(session.subscription) : null,
    subscriptionStatus: subscription?.status || null,
    accessToken,
  };
}

function verifyRazorpay(body) {
  const { keySecret: secret } = assertRazorpayConfig();
  const orderId = String(body.razorpay_order_id || body.orderId || '');
  const paymentId = String(body.razorpay_payment_id || body.paymentId || '');
  const signature = String(body.razorpay_signature || body.signature || '');
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  const ok = Boolean(signature) && Buffer.byteLength(signature) === Buffer.byteLength(expected) && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!ok) return { active: false, provider: 'razorpay', message: 'Razorpay signature verification failed.' };
  const plan = getPlan(body.plan || 'monthly');
  return {
    active: true,
    provider: 'razorpay',
    plan: plan.checkoutPlan,
    paymentId,
    orderId,
    accessToken: createVerifiedEntitlement({
      provider: 'razorpay',
      userId: body.userId,
      plan,
      paymentId,
      orderId,
      currency: normalizeCurrency(body.currency, 'INR'),
      amount: Number(body.amount || 0),
    }),
  };
}

async function verifyPayPal(body) {
  const token = await paypalAccessToken();
  const baseUrl = paypalBaseUrl();
  const plan = getPlan(body.plan || 'monthly');
  const subscriptionId = String(body.subscription_id || body.subscriptionId || '');
  if (subscriptionId) {
    const response = await fetch(`${baseUrl}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.message || 'PayPal subscription lookup failed');
    const active = data.status === 'ACTIVE';
    return {
      active,
      provider: 'paypal',
      plan: plan.checkoutPlan,
      subscriptionId,
      accessToken: active ? createVerifiedEntitlement({ provider: 'paypal', userId: body.userId, plan, subscriptionId }) : '',
      message: active ? '' : 'PayPal subscription is not active yet.',
    };
  }

  const orderId = String(body.token || body.orderId || body.paypalOrderId || '');
  const capture = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  const data = await capture.json().catch(() => null);
  if (!capture.ok && data?.name !== 'ORDER_ALREADY_CAPTURED') throw new Error(data?.message || 'PayPal capture failed');
  const completed = data?.status === 'COMPLETED' || data?.name === 'ORDER_ALREADY_CAPTURED';
  return {
    active: completed,
    provider: 'paypal',
    plan: plan.checkoutPlan,
    orderId,
    accessToken: completed ? createVerifiedEntitlement({ provider: 'paypal', userId: body.userId, plan, orderId }) : '',
    message: completed ? '' : 'PayPal payment is not complete yet.',
  };
}

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-verify', 30, 60_000)) return;

  try {
    const params = query(req);
    const body = req.method === 'POST' ? await readJson(req) : Object.fromEntries(params.entries());
    const provider = String(body.provider || params.get('provider') || '').toLowerCase();
    if (provider === 'stripe' || body.session_id || body.sessionId) {
      return json(res, 200, await verifyStripe(String(body.session_id || body.sessionId || ''), body.userId));
    }
    if (provider === 'razorpay') return json(res, 200, verifyRazorpay(body));
    if (provider === 'paypal') return json(res, 200, await verifyPayPal(body));
    return json(res, 400, { active: false, error: 'Payment provider is required.' });
  } catch (error) {
    return json(res, 500, { active: false, error: errorMessage(error, 'Payment verification failed') });
  }
}
