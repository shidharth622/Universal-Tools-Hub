# Environment Setup Guide

Generated: 2026-05-26

## Local Setup

1. Copy `.env.example` to `.env`.
2. Fill only the values you actually have.
3. Restart `npm run dev` after changing env.
4. Never commit `.env`.

## Frontend Public Variables

Variables starting with `VITE_` are bundled into the browser. They are visible to users.

Safe examples:

- `VITE_FIREBASE_API_KEY` and other Firebase web config values.
- `VITE_GA_MEASUREMENT_ID`.
- `VITE_ADSENSE_CLIENT_ID`.
- `VITE_APP_URL`.

Do not put private provider secrets in `VITE_` variables.

## Backend Secret Variables

These belong only in Vercel serverless env, backend `.env`, or a secret manager:

- `DATABASE_URL`
- `JWT_SECRET`
- `FIREBASE_SERVICE_ACCOUNT`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `PAYMENT_ENTITLEMENT_SECRET`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `PAYPAL_CLIENT_SECRET`
- `PAYPAL_WEBHOOK_ID`
- `OPENAI_API_KEY`
- `AI_API_KEY`
- `XAI_API_KEY`
- `GROK_API_KEY`
- `GEMINI_API_KEY`
- `GOOGLE_API_KEY`
- `XAI_BASE_URL` / `XAI_API_BASE_URL` when overriding the default xAI endpoint
- `GEMINI_BASE_URL` when overriding the default Gemini endpoint
- `SMTP_PASS`
- third-party API secret keys

## Vercel/Netlify Setup

Frontend public variables:

1. Open the project dashboard.
2. Go to Environment Variables.
3. Add required `VITE_` variables.
4. Redeploy.

Backend/serverless variables:

1. Add secret variables without `VITE_`.
2. Keep payment, AI, database, email, and API secrets server-side.
3. Redeploy functions.

## Required Now

- Firebase public config if you want login/signup/dashboard/admin.
- `VITE_APP_URL` and `FRONTEND_URL` for production redirects.
- `VITE_ENABLE_ADMIN_PANEL` plus admin UID/email if you want admin access.

## Optional/Future

- Stripe/Razorpay/PayPal env for premium billing. Use `PAYMENT_PROVIDER=auto`; India routes to Razorpay when configured, other supported card countries route to Stripe, and PayPal is used when selected/supported.
- AdSense env for ads.
- GA/Clarity/Meta env for analytics.
- AI/STT/TTS env for real AI/voice backend. For Gemini use `AI_PROVIDER=gemini` with backend-only `GEMINI_API_KEY` or `GOOGLE_API_KEY`. For Grok/xAI use `AI_PROVIDER=xai` or `AI_PROVIDER=grok` with backend-only `XAI_API_KEY` or `GROK_API_KEY`; never use `VITE_` for provider secret keys.
- Live data APIs for IFSC, domain, DNS, weather, maps, image/video generation.

## Test Checklist

- Run `npm run typecheck`.
- Run `npm run build`.
- Open `/login` after Firebase values are added.
- Open `/premium` after Stripe values are added.
- Open API-required tools and verify they show honest setup notices until configured.
