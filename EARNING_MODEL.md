# Website Earning Model

This website currently supports two working monetization paths in code:

1. Ads for free users
2. Premium subscription for ad-free usage

## Current Status

| Model | Code status | What must be configured before real earning |
|---|---|---|
| AdSense ads | Implemented | Add real `VITE_ADSENSE_ID` and approve the site in Google AdSense |
| Ad-gated copy/download | Implemented | Real AdSense ID required; free users wait before copy/download |
| Premium monthly/yearly | Implemented with global payment routing | Add Stripe/Razorpay/PayPal provider env for the providers you enable |
| Premium removes ads | Implemented | Payment verification must return a signed entitlement or active Stripe subscription |
| Billing portal | Implemented for Stripe | Enable Stripe Customer Portal in Stripe dashboard |
| Invoice history | Implemented for Stripe invoices | Stripe env must be configured |
| Razorpay routes | Implemented | India/INR checkout can use Razorpay when env is configured |
| PayPal routes | Implemented | PayPal checkout/webhook can run in sandbox or live mode |

## Required Environment Variables

```env
VITE_ADSENSE_ID=ca-pub-your-real-id

VITE_PREMIUM_MONTHLY_USD=4.99
VITE_PREMIUM_YEARLY_USD=39.99

STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_PRICE_ID_MONTHLY=price_xxx
STRIPE_PRICE_ID_YEARLY=price_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_AUTOMATIC_TAX=false
PAYMENT_PROVIDER=auto
PAYMENT_ENTITLEMENT_SECRET=long_random_secret
```

Optional:

```env
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
RAZORPAY_WEBHOOK_SECRET=xxx
PAYPAL_CLIENT_ID=xxx
PAYPAL_CLIENT_SECRET=xxx
PAYPAL_WEBHOOK_ID=xxx
PAYPAL_MODE=sandbox
```

## How The Earning Flow Works

Free users:

- See display ads through `AdBanner`
- See an ad gate before copy/download actions
- Can access all tools with ads

Premium users:

- Upgrade through the global payment selector
- Stripe, Razorpay, or PayPal must be verified by backend/provider APIs
- A signed entitlement or active Stripe subscription is saved for the account/device
- Verified active payment hides ads
- Copy/download happens immediately without the ad gate
- Stripe billing portal and invoice history are available when Stripe is the provider

## What Is Working In Code

- Premium page has monthly/yearly pricing.
- Stripe checkout API route creates subscription checkout sessions.
- Stripe verify route confirms paid checkout session and returns customer id.
- Stripe subscription status route checks active/trialing subscription.
- Stripe portal route opens billing management.
- Payment history route lists invoices.
- AdBanner hides ads for premium users.
- Download gate is skipped for premium users.

## What Is Not Live Until You Configure It

- Real AdSense earning will not start until `VITE_ADSENSE_ID` is real and approved.
- Real premium earning will not start until Stripe keys and price ids are real.
- Stripe webhook currently logs events only; subscription status is checked live from Stripe using customer id.
- Razorpay is not connected to the Premium page yet.

## Best Recommended Earning Setup

1. Use AdSense for all free users.
2. Keep Premium as the main subscription offer:
   - Monthly: `$4.99`
   - Yearly: `$39.99`
3. Keep ad gate on copy/download actions for free users.
4. Add Pro benefits gradually:
   - No ads
   - No wait gate
   - More AI usage
   - Saved history
   - Batch PDF/image tools
5. Use Stripe as primary global billing.
6. Add Razorpay later only if you want India-focused UPI/card payments.

## Final Answer

The earning model is properly wired in code, but it will earn real money only after you add the real AdSense and Stripe configuration in your deployment environment.
