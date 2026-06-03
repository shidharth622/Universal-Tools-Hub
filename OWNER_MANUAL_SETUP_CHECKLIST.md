# Owner Manual Setup Checklist

Generated: 2026-05-26

Use this as your launch setup list. Do not paste real secret values into GitHub.

## Firebase Authentication

Status: Partial
Priority: Critical
Owner Action Required: Yes

What is missing:
Firebase Console providers and real public web config must be added in your local/deployment environment.

Where to add:
Local `.env` and hosting environment variables.

Env variable name:
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`

Example value format:
`VITE_FIREBASE_PROJECT_ID=your-project-id`

Public or Secret:
Frontend public Firebase web config.

How to get it:
Firebase Console > Project settings > Your apps > Web app config.

How to add it:
Create `.env` from `.env.example`, paste the Firebase values, restart `npm run dev`.

How to test:
Open `/login`, sign in with email/password and Google after providers are enabled.

What will break if missing:
Login, signup, forgot password, dashboard, profile, settings, admin access, and premium account state.

Security warning:
Do not commit `.env`. Do not add Firebase service account JSON to frontend.

## Firebase Auth Providers

Status: Missing until console setup
Priority: Critical
Owner Action Required: Yes

What is missing:
Email/password and Google sign-in must be enabled.

Where to add:
Firebase Console.

Env variable name:
No new env variable.

Example value format:
Dashboard setting only.

Public or Secret:
Dashboard setting.

How to get it:
Firebase Console > Authentication > Sign-in method.

How to add it:
Enable Email/Password. Enable Google and set support email.

How to test:
Try signup, login, Google login, logout, and forgot password.

What will break if missing:
Auth UI will show config-ready state but provider actions will fail.

Security warning:
Add `localhost` and production domain to Authorized domains.

## Firestore/User Data

Status: Missing durable database wiring
Priority: High
Owner Action Required: Yes

What is missing:
Cloud saving for favorites, saved results, preferences, admin data, subscription state, and contact messages.

Where to add:
Firebase Console and future backend/Firestore service files.

Env variable name:
Uses Firebase config above. Backend Admin SDK needs `FIREBASE_SERVICE_ACCOUNT` only on server if used.

Example value format:
`FIREBASE_SERVICE_ACCOUNT={...json...}` as backend secret only.

Public or Secret:
Backend secret for service account; Firestore rules in Firebase Console.

How to get it:
Firebase Console > Firestore Database and Project settings > Service accounts.

How to add it:
Create Firestore database, apply rules from `FIRESTORE_RULES.md`, then wire save/load services.

How to test:
Login, save a favorite/result, refresh, verify only the signed-in user can read it.

What will break if missing:
Dashboard remains local/basic; cross-device saved data will not persist.

Security warning:
Never use public write rules.

## Admin Access

Status: Partial
Priority: High
Owner Action Required: Yes

What is missing:
Production-grade server-side role verification.

Where to add:
`.env`, Firebase custom claims or Firestore role document, backend token verifier.

Env variable name:
`VITE_ENABLE_ADMIN_PANEL`, `VITE_ADMIN_USER_UID`, `VITE_ADMIN_USER_EMAIL`

Example value format:
`VITE_ADMIN_USER_EMAIL=owner@example.com`

Public or Secret:
Frontend public convenience gate; production role must be backend/Firebase rule based.

How to get it:
Login once, copy UID from Firebase Auth user list.

How to add it:
Set env values locally and in hosting dashboard. For production, add custom claim `admin: true`.

How to test:
Non-admin user must not access `/admin`; admin user should.

What will break if missing:
Admin panel will be hidden or inaccessible.

Security warning:
Do not rely only on frontend env gates for high-value production admin.

## Stripe Subscriptions

Status: Backend-ready, manual setup required
Priority: High
Owner Action Required: Yes

What is missing:
Real Stripe product, prices, webhook secret, and durable entitlement storage.

Where to add:
Vercel/backend env and Stripe Dashboard.

Env variable name:
`STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_MONTHLY`, `STRIPE_PRICE_ID_YEARLY`, `STRIPE_WEBHOOK_SECRET`, `FRONTEND_URL`

Example value format:
`STRIPE_PRICE_ID_MONTHLY=price_xxxxxxxxx`

Public or Secret:
Backend secret.

How to get it:
Stripe Dashboard > Developers and Product catalog.

How to add it:
Create subscription products/prices, add env vars, configure webhook `/api/stripe/webhook`.

How to test:
Use Stripe test mode cards, verify checkout, portal, status, and webhook logs.

What will break if missing:
Premium checkout and subscription verification will not work.

Security warning:
Never put `STRIPE_SECRET_KEY` in a `VITE_` variable.

## Razorpay

Status: Optional backend-ready routes
Priority: Medium
Owner Action Required: Optional

What is missing:
Frontend Premium flow does not currently use Razorpay as the primary path.

Where to add:
`api/razorpay/` env and future frontend payment selector.

Env variable name:
`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

Example value format:
`RAZORPAY_KEY_ID=rzp_live_xxxxx`

Public or Secret:
Key ID can be public in checkout; key secret and webhook secret are backend secrets.

How to get it:
Razorpay Dashboard > Account and Settings > API keys.

How to add it:
Add backend env, configure webhook, verify signature on server.

How to test:
Create test order, verify payment signature, confirm no frontend-only success state.

What will break if missing:
Only Razorpay payment path is unavailable.

Security warning:
Payment success must be verified on backend/webhook.

## AdSense

Status: Partial
Priority: Medium
Owner Action Required: Yes before monetization

What is missing:
Real AdSense publisher ID and slot IDs.

Where to add:
`.env`, hosting env, Google AdSense dashboard.

Env variable name:
`VITE_ADSENSE_CLIENT_ID`, `VITE_ADSENSE_ID`, `VITE_ADSENSE_HEADER_SLOT`, `VITE_ADSENSE_TOOL_SLOT`, `VITE_ADSENSE_FOOTER_SLOT`

Example value format:
`VITE_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxxxxx`

Public or Secret:
Frontend public.

How to get it:
Google AdSense > Ads > By ad unit.

How to add it:
Add env values, deploy, wait for approval.

How to test:
Inspect ad slots in production. Do not expect real ads on localhost.

What will break if missing:
Ad slots stay placeholder/hidden and no ad revenue starts.

Security warning:
Do not fake revenue or impression numbers.

## AI Assistant Backend

Status: Local helper ready, AI backend optional
Priority: Medium
Owner Action Required: Optional for real AI chat

What is missing:
AI provider key and backend runtime.

Where to add:
Backend/serverless env only.

Env variable name:
`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `OPENAI_API_KEY`, `XAI_API_KEY`, `GROK_API_KEY`, `XAI_MODEL`, `GROK_MODEL`, `XAI_BASE_URL`, `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `GEMINI_MODEL`, `GEMINI_BASE_URL`

Example value format:
OpenAI: `AI_PROVIDER=openai`, `OPENAI_API_KEY=...`, `AI_MODEL=gpt-4.1-mini`
Grok/xAI: `AI_PROVIDER=xai` or `AI_PROVIDER=grok`, `XAI_API_KEY=...`, `XAI_MODEL=grok-4`, `XAI_BASE_URL=https://api.x.ai/v1`
Gemini: `AI_PROVIDER=gemini`, `GEMINI_API_KEY=...`, `GEMINI_MODEL=gemini-3.5-flash`, `GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta`

Public or Secret:
Backend secret.

How to get it:
Provider dashboard.

How to add it:
Set backend env. Keep frontend calling `/api/assistant/chat`.

How to test:
Ask assistant a general question and a local tool task.

What will break if missing:
Only real AI chat is unavailable. Local helper/tool mode remains available.

Security warning:
Never create `VITE_OPENAI_API_KEY`, `VITE_XAI_API_KEY`, `VITE_GROK_API_KEY`, or `VITE_GEMINI_API_KEY`.

## Live Data APIs

Status: API-required tools are honest, not fake
Priority: Medium
Owner Action Required: Optional per tool

What is missing:
Trusted APIs for IFSC lookup, SWIFT lookup, bank holidays, domain availability, WHOIS, DNS, SSL, weather, maps, video/image generation, auto captions, and live rates.

Where to add:
Backend/serverless env and API service files.

Env variable name:
See `.env.example` sections for live data.

Example value format:
`IFSC_API_URL=https://provider.example/api`

Public or Secret:
Most provider keys are backend secrets.

How to get it:
Provider dashboard/documentation.

How to add it:
Set backend env, implement provider adapter, return structured results.

How to test:
Use known valid input and compare with official/provider result.

What will break if missing:
API-required tools show honest setup notices instead of fake data.

Security warning:
Do not put live API secrets in `VITE_` unless the provider explicitly documents browser-safe public keys.

## Analytics

Status: Partial
Priority: Medium
Owner Action Required: Yes for production tracking

What is missing:
Real GA/Clarity/Meta IDs and privacy notice review.

Where to add:
`.env`, hosting env, analytics dashboards.

Env variable name:
`VITE_GA_MEASUREMENT_ID`, `VITE_CLARITY_ID`, `VITE_META_PIXEL_ID`

Example value format:
`VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX`

Public or Secret:
Frontend public.

How to get it:
Google Analytics, Microsoft Clarity, Meta Events Manager.

How to add it:
Add env values, deploy, verify events.

How to test:
Use Realtime analytics/debug view.

What will break if missing:
You will not receive production analytics.

Security warning:
Review cookie/privacy policy before tracking users.

## Contact And Email

Status: Partial
Priority: Medium
Owner Action Required: Yes for real support form delivery

What is missing:
Backend email/contact submission service.

Where to add:
Backend/env or third-party form service.

Env variable name:
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_API_KEY`

Example value format:
`SMTP_HOST=smtp.example.com`

Public or Secret:
Backend secret.

How to get it:
Email provider or form service dashboard.

How to add it:
Create endpoint, validate input, add spam protection, save messages.

How to test:
Submit contact form and verify admin/email receipt.

What will break if missing:
Contact form may not send real messages.

Security warning:
Do not expose SMTP credentials in frontend.

## Legal Content

Status: Partial
Priority: High before public monetization
Owner Action Required: Yes

What is missing:
Owner-specific legal review, business address, refund policy, contact email, jurisdiction, data processor details.

Where to add:
`src/pages/StaticPages.tsx`.

Env variable name:
None.

Example value format:
Business/legal content text.

Public or Secret:
Public site content.

How to get it:
Qualified legal professional or trusted policy generator reviewed for your business.

How to add it:
Edit static pages and footer links.

How to test:
Open all legal routes and verify footer links.

What will break if missing:
AdSense, payments, and trust/compliance review may fail.

Security warning:
Do not publish fake legal claims.
