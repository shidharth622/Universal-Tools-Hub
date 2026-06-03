# Payment And Subscription Audit Report

Generated: 2026-05-26

## Current Status

Stripe and Razorpay serverless route structures exist. The site does not fake payment success.

Key files:

- `src/pages/PremiumPage.tsx`
- `api/stripe/create-checkout-session.js`
- `api/stripe/verify-checkout-session.js`
- `api/stripe/subscription-status.js`
- `api/stripe/create-portal-session.js`
- `api/stripe/payment-history.js`
- `api/stripe/webhook.js`
- `api/razorpay/create-order.js`
- `api/razorpay/verify-payment.js`

## Implemented

- Stripe checkout route structure.
- Stripe subscription status route.
- Stripe billing portal route.
- Stripe payment history route.
- Stripe webhook route.
- Razorpay order and signature verification route.
- Basic rate limiting in API utilities.
- Return URL validation has been hardened.

## Manual Setup Needed

- Stripe product and recurring prices.
- `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_MONTHLY`, `STRIPE_PRICE_ID_YEARLY`, `STRIPE_WEBHOOK_SECRET`.
- Stripe webhook endpoint pointing to `/api/stripe/webhook`.
- Durable subscription storage tied to Firebase UID.
- Backend Firebase token verification before returning user-specific billing data.
- Razorpay dashboard keys/webhook if using Razorpay.

## Production Rules

- Do not trust frontend premium state alone.
- Do not mark payment successful from browser callback alone.
- Use webhooks to update subscription status.
- Store customer/subscription IDs server-side.
- Verify the logged-in user owns the customer ID.

## Testing

- Stripe test checkout monthly/yearly.
- Failed payment path.
- Cancel checkout path.
- Billing portal path.
- Webhook delivery in Stripe CLI/dashboard.
- Non-logged-in premium actions.
