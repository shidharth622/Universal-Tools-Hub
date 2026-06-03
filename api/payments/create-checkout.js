import {
  addQueryParams,
  chooseProvider,
  createVerifiedEntitlement,
  env,
  errorMessage,
  assertRazorpayConfig,
  formatDecimalAmount,
  getPlan,
  getStripe,
  json,
  normalizeCountry,
  normalizeCurrency,
  paypalAccessToken,
  paypalBaseUrl,
  priceForPlan,
  razorpayPlanIdForPlan,
  rateLimit,
  readJson,
  sanitizeUrl,
} from './_utils.js';

async function createStripeCheckout({ plan, price, returnUrl, userId, email, country }) {
  const stripe = getStripe();
  const successUrl = addQueryParams(returnUrl, { provider: 'stripe', session_id: '{CHECKOUT_SESSION_ID}', plan: plan.checkoutPlan });
  const cancelUrl = addQueryParams(returnUrl, { canceled: '1', provider: 'stripe', plan: plan.checkoutPlan });
  const metadata = { planId: plan.id, checkoutPlan: plan.checkoutPlan, userId: userId || '', country, currency: price.currency };
  const useStaticPriceIds = env('STRIPE_USE_PRICE_IDS') === 'true';
  const staticPriceId = plan.checkoutPlan === 'business'
    ? env('STRIPE_PRICE_ID_BUSINESS_MONTHLY')
    : plan.checkoutPlan === 'yearly'
      ? env('STRIPE_PRICE_ID_YEARLY')
      : env('STRIPE_PRICE_ID_MONTHLY');
  const mode = plan.interval === 'lifetime' ? 'payment' : 'subscription';
  const lineItem = useStaticPriceIds && staticPriceId
    ? { price: staticPriceId, quantity: 1 }
    : {
      quantity: 1,
      price_data: {
        currency: price.currency.toLowerCase(),
        unit_amount: price.minorAmount,
        product_data: { name: plan.name },
        ...(mode === 'subscription' ? { recurring: { interval: plan.interval === 'yearly' ? 'year' : 'month' } } : {}),
      },
    };

  const session = await stripe.checkout.sessions.create({
    mode,
    payment_method_types: ['card'],
    customer_email: email || undefined,
    line_items: [lineItem],
    allow_promotion_codes: true,
    automatic_tax: { enabled: env('STRIPE_AUTOMATIC_TAX') === 'true' },
    metadata,
    subscription_data: mode === 'subscription' ? { metadata } : undefined,
    payment_intent_data: mode === 'payment' ? { metadata } : undefined,
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return { provider: 'stripe', type: 'redirect', url: session.url, sessionId: session.id, price };
}

async function createRazorpayCheckout({ plan, price, userId, email, country }) {
  const { keyId, keySecret } = assertRazorpayConfig();
  if (price.currency !== 'INR') throw new Error('Razorpay supports INR checkout only in this app.');
  const receipt = `uthub_${Date.now()}`;
  const razorpayPlanId = razorpayPlanIdForPlan(plan);
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: price.minorAmount,
      currency: price.currency,
      receipt,
      notes: { planId: plan.id, checkoutPlan: plan.checkoutPlan, razorpayPlanId: razorpayPlanId || '', userId: userId || '', email: email || '', country },
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.description || 'Razorpay order failed');
  return {
    provider: 'razorpay',
    type: 'razorpay',
    keyId,
    order: data,
    plan,
    price,
  };
}

async function createPayPalCheckout({ plan, price, returnUrl, userId }) {
  const token = await paypalAccessToken();
  const baseUrl = paypalBaseUrl();
  const planId = plan.checkoutPlan === 'yearly' ? env('PAYPAL_PLAN_ID_YEARLY') : env('PAYPAL_PLAN_ID_MONTHLY');
  if (planId && plan.interval !== 'lifetime') {
    const response = await fetch(`${baseUrl}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plan_id: planId,
        custom_id: userId || undefined,
        application_context: {
          return_url: addQueryParams(returnUrl, { provider: 'paypal', plan: plan.checkoutPlan }),
          cancel_url: addQueryParams(returnUrl, { canceled: '1', provider: 'paypal', plan: plan.checkoutPlan }),
        },
      }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.message || 'PayPal subscription failed');
    const approve = data.links?.find(link => link.rel === 'approve')?.href;
    return { provider: 'paypal', type: 'redirect', url: approve, subscriptionId: data.id, price };
  }

  const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        custom_id: userId || undefined,
        amount: { currency_code: price.currency, value: formatDecimalAmount(price.amount, price.currency) },
      }],
      application_context: {
        return_url: addQueryParams(returnUrl, { provider: 'paypal', plan: plan.checkoutPlan }),
        cancel_url: addQueryParams(returnUrl, { canceled: '1', provider: 'paypal', plan: plan.checkoutPlan }),
      },
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || 'PayPal order failed');
  const approve = data.links?.find(link => link.rel === 'approve')?.href;
  return { provider: 'paypal', type: 'redirect', url: approve, orderId: data.id, price };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-checkout', 15, 60_000)) return;

  try {
    const body = await readJson(req);
    const plan = getPlan(body.plan);
    if (!plan || plan.checkoutPlan === 'free' || plan.basePriceUSD <= 0) {
      return json(res, 400, { error: 'Paid plan required for checkout.' });
    }
    const country = normalizeCountry(body.country);
    const currency = normalizeCurrency(body.currency);
    const returnUrl = sanitizeUrl(String(body.returnUrl || ''));
    const requestedProvider = String(body.provider || '');
    const price = await priceForPlan(plan, currency);
    const provider = chooseProvider({ requestedProvider, country, currency: price.currency });

    if (!provider) {
      return json(res, 200, {
        configured: false,
        message: 'Payment is not available in your region yet.',
        providers: {},
      });
    }

    const context = { plan, price, returnUrl, userId: body.userId, email: body.email, country };
    const payload =
      provider === 'razorpay' ? await createRazorpayCheckout(context)
        : provider === 'paypal' ? await createPayPalCheckout(context)
          : await createStripeCheckout(context);

    return json(res, 200, {
      configured: true,
      ...payload,
      entitlementPreview: createVerifiedEntitlement({ provider: 'preview', plan, currency: price.currency, amount: price.amount }) ? undefined : 'Set JWT_SECRET or PAYMENT_ENTITLEMENT_SECRET for signed entitlements.',
    });
  } catch (error) {
    return json(res, 500, { error: errorMessage(error, 'Payment checkout failed') });
  }
}
