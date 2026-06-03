# Security Audit Report

Generated: 2026-05-25

## 2026-05-26 Addendum

- `.env.example` was rewritten with placeholders only. No real Firebase, AI, payment, SMTP, database, or API secrets were added.
- Existing `.gitignore` ignores `.env`, `.env.local`, and `.env.*.local`.
- Firebase config remains frontend-public only; Firebase service account/admin secrets must stay backend-only.
- Admin access is still a frontend/env gate plus auth guard. Production-sensitive admin APIs must verify Firebase custom claims or server-side roles.
- Payment routes must verify authenticated ownership server-side before returning customer, subscription, portal, or invoice data.
- `npm audit --audit-level=moderate` currently reports 11 advisories: 10 moderate and 1 high. The high-risk chain is transitive through Firebase packages using vulnerable `undici`; `qs` also has a moderate advisory. Plan a dependency upgrade pass and regression test Firebase Auth afterward.

## Fixed In This Pass

- CSP now allows Firebase/Google Auth endpoints and frames required for Google sign-in.
- Permissions-Policy now allows microphone on same origin for the voice assistant while keeping camera/geolocation disabled.
- Stripe return URLs are restricted to FRONTEND_URL or localhost to reduce phishing/open-redirect risk.
- Premium-active state no longer becomes true for logged-out users based only on a stored customer id.
- API client attaches Firebase ID tokens when available so backend verification can be added without changing frontend calls.
- Generic AI endpoint no longer fabricates local AI fallback content when no backend key exists.

## Existing Controls

- Firebase config is environment-driven.
- ProtectedRoute guards dashboard/profile/settings/admin pages.
- Admin nav appears only for configured admin UID/email.
- AI assistant has a safety filter for OTP, PIN, CVV, passwords, secret keys, fraud, deepfake, and hacking requests.
- Serverless API routes include basic rate limiting.
- Generated legal/finance/payment outputs include disclaimers and avoid payment verification claims.

## Remaining High-Priority Security Work

- Add Firebase Admin SDK or another trusted verifier to validate Authorization bearer tokens on backend API routes.
- Persist Stripe customer/subscription mapping server-side and only return subscription status for the authenticated owner.
- Replace env-only admin authorization with Firebase custom claims or Firestore role documents.
- Apply Firestore rules from FIRESTORE_RULES.md before storing user data.
- Add audit logging for admin and payment-sensitive actions.
- Review all third-party API CORS origins before production.

## Sensitive Data Rules

Never store OTP, UPI PIN, ATM PIN, CVV, card PIN, passwords, private keys, API keys, or full payment card data in localStorage, Firestore, analytics, or assistant memory.
