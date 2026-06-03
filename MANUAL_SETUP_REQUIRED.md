# Manual Setup Required

Generated: 2026-05-25

## Required Before Public Launch

1. Firebase Auth
- Create Firebase project and web app.
- Add VITE_FIREBASE_* values to .env and production hosting env.
- Enable Authentication > Email/Password.
- Enable Google provider if Google login is needed.
- Add localhost and production domain under Firebase authorized domains.

2. Admin Access
- Set VITE_ENABLE_ADMIN_PANEL=true only when ready.
- Set VITE_ADMIN_USER_UID and/or VITE_ADMIN_USER_EMAIL for the first admin.
- For production, replace env-only admin check with Firebase custom claims or Firestore role verification.

3. Payments
- Add payment backend env: FRONTEND_URL, PAYMENT_PROVIDER=auto, PAYMENT_ENTITLEMENT_SECRET or JWT_SECRET, Stripe/Razorpay/PayPal secrets, and webhook secrets for the providers you enable.
- Deploy /api/stripe/webhook and register it in Stripe dashboard.
- Persist subscription/customer linkage in Firestore or backend DB.
- Do not trust frontend/localStorage as the final Pro entitlement source.

4. Security/Deployment
- Set FRONTEND_URL and BACKEND_URL in production.
- Keep .env out of Git.
- Review Vercel environment variables before deploying.
- Run npm run verify before release.

## Optional Later

- Firestore saved results/favorites sync.
- AI backend keys: `AI_PROVIDER`, OpenAI `OPENAI_API_KEY`, Grok/xAI `XAI_API_KEY`/`GROK_API_KEY`, or Gemini `GEMINI_API_KEY`/`GOOGLE_API_KEY` with `GEMINI_MODEL`. Keep all provider keys backend-only and never create `VITE_*` secret keys.
- STT/TTS provider keys for server-side voice.
- Exchange-rate API for live conversions.
- IFSC/SWIFT/bank holiday APIs.
- WHOIS/DNS/domain availability APIs.
- Weather/Google Maps APIs.
- Image/video generation APIs.
- AdSense publisher ID.

## Firebase Console Checklist

- Authentication > Sign-in method > Email/Password enabled.
- Authentication > Sign-in method > Google enabled and OAuth consent configured.
- Authentication > Settings > Authorized domains includes localhost and production domain.
- Firestore enabled only when rules are configured.

## Unauthorized Domain Fix

If Firebase shows auth/unauthorized-domain, open Firebase Console > Authentication > Settings > Authorized domains and add the exact domain being used, for example localhost, 127.0.0.1, your Vercel preview domain, and your production domain.
