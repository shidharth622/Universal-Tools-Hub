# Global Payment Setup Guide

## What Is Implemented

- `/api/payments/create-checkout`
- `/api/payments/create-subscription`
- `/api/payments/verify`
- `/api/payments/plans`
- `/api/payments/history`
- `/api/payments/invoice?id=...` and `/api/payments/invoice/:id`
- `/api/payments/cancel-subscription`
- `/api/payments/resume-subscription`
- `/api/payments/change-plan`
- `/api/webhooks/stripe`
- `/api/webhooks/razorpay`
- `/api/webhooks/paypal`
- `/api/currency/convert`
- `/api/currency/supported`
- `/api/geo/detect`

## Required Backend Env

```env
FRONTEND_URL=https://yourdomain.com
BACKEND_URL=https://yourdomain.com
PAYMENT_PROVIDER=auto
PAYMENT_DEFAULT_CURRENCY=USD
PAYMENT_ENTITLEMENT_SECRET=use_a_long_random_secret

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_ID_MONTHLY=
STRIPE_PRICE_ID_YEARLY=
STRIPE_AUTOMATIC_TAX=false
STRIPE_USE_PRICE_IDS=false

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RAZORPAY_PLAN_ID_MONTHLY=
RAZORPAY_PLAN_ID_YEARLY=

PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
PAYPAL_WEBHOOK_ID=
PAYPAL_MODE=sandbox
PAYPAL_PLAN_ID_MONTHLY=
PAYPAL_PLAN_ID_YEARLY=

EXCHANGE_RATE_API_URL=
EXCHANGE_RATE_API_KEY=
EXCHANGE_RATE_BASE_CURRENCY=USD
```

## Frontend Public Env

```env
VITE_PAYMENT_DEFAULT_CURRENCY=USD
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_RAZORPAY_KEY_ID=
VITE_DEFAULT_COUNTRY=US
VITE_DEFAULT_LANGUAGE=en
VITE_DEFAULT_CURRENCY=USD
```

Never put `STRIPE_SECRET_KEY`, `RAZORPAY_KEY_SECRET`, `PAYPAL_CLIENT_SECRET`, `PAYMENT_ENTITLEMENT_SECRET`, `JWT_SECRET`, `DATABASE_URL`, or AI keys in `VITE_`.

## Provider Routing

- India + INR + Razorpay env: Razorpay.
- Supported card currency + Stripe env: Stripe.
- Supported PayPal currency + PayPal env: PayPal.
- Otherwise the UI shows: `Payment is not available in your region yet.`

Plan cards always display the selected local currency. If live exchange rates are not configured, they use built-in fallback display rates and clearly label that state in the UI.

## Manual Setup

Stripe:
- Create product/prices if using `STRIPE_USE_PRICE_IDS=true`.
- Add webhook endpoint: `/api/webhooks/stripe`.
- Copy `STRIPE_WEBHOOK_SECRET`.

Razorpay:
- Copy key id and key secret.
- Add webhook endpoint: `/api/webhooks/razorpay`.
- Copy webhook secret.
- Optional: create Razorpay subscription plans and set `RAZORPAY_PLAN_ID_MONTHLY` / `RAZORPAY_PLAN_ID_YEARLY`.

PayPal:
- Create REST app.
- Add webhook endpoint: `/api/webhooks/paypal`.
- Copy webhook id.
- Optional: create PayPal subscription plans and set `PAYPAL_PLAN_ID_MONTHLY` / `PAYPAL_PLAN_ID_YEARLY`.

## Local Test

1. Fill `.env`.
2. Restart `npm run dev`.
3. Open `/premium`.
4. Select country/currency/provider.
5. Use sandbox/test mode keys only on localhost.
6. Confirm payment is not unlocked unless `/api/payments/verify` returns a verified access token.

Free trial is intentionally disabled.
