import { getStripe, json, rateLimit, verifyEntitlement } from './_utils.js';

async function stripeActive(payload) {
  const stripe = getStripe();
  if (payload.subscriptionId) {
    const sub = await stripe.subscriptions.retrieve(payload.subscriptionId);
    return {
      active: ['active', 'trialing'].includes(sub.status),
      status: sub.status,
      currentPeriodEnd: sub.current_period_end ? sub.current_period_end * 1000 : null,
    };
  }
  if (payload.customerId) {
    const subs = await stripe.subscriptions.list({ customer: payload.customerId, status: 'all', limit: 10 });
    const activeSub = subs.data.find(sub => ['active', 'trialing'].includes(sub.status));
    return {
      active: Boolean(activeSub),
      status: activeSub?.status || 'inactive',
      currentPeriodEnd: activeSub?.current_period_end ? activeSub.current_period_end * 1000 : null,
    };
  }
  return { active: false, status: 'missing' };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-status', 60, 60_000)) return;

  const url = new URL(req.url || '/', 'http://localhost');
  const access = url.searchParams.get('access') || url.searchParams.get('entitlement') || '';
  const legacyCustomerId = url.searchParams.get('customerId') || '';
  try {
    if (legacyCustomerId) {
      const result = await stripeActive({ customerId: legacyCustomerId });
      return json(res, 200, { ...result, provider: 'stripe' });
    }
    const payload = verifyEntitlement(access);
    if (!payload) return json(res, 200, { active: false, status: 'missing-or-expired' });
    if (payload.provider === 'stripe') {
      const result = await stripeActive(payload);
      return json(res, 200, { ...result, provider: 'stripe', plan: payload.planId, premiumUntil: payload.expiresAt || null });
    }
    return json(res, 200, {
      active: true,
      status: 'active',
      provider: payload.provider,
      plan: payload.planId,
      premiumUntil: payload.expiresAt || null,
    });
  } catch {
    return json(res, 200, { active: false, status: 'provider-check-failed' });
  }
}
