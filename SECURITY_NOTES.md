# Security Notes

Generated: 2026-05-29

## What Is Safe In Frontend

- Firebase web config values with `VITE_FIREBASE_*`
- Public Stripe publishable key
- Public analytics IDs
- Public API base URLs

## What Must Never Be In Frontend

- Firebase service account JSON
- Firebase Admin SDK private key
- Stripe secret key or webhook secret
- SMTP username/password
- OpenAI or other private AI keys
- Database passwords
- JWT signing secrets
- Payment card data, CVV, OTP, UPI PIN, ATM PIN, or banking passwords

## Auth Security Model

- Firebase Auth manages identity and session persistence.
- Firestore `users/{uid}` stores profile, role, plan, status, limits, and preferences.
- Frontend role checks are only UX gates.
- Firestore rules enforce that normal users cannot change `role`, `plan`, or `status`.
- Payment/subscription plan changes should come from a trusted backend or verified webhook.
- Admin role should ideally be backed by Firebase custom claims in production.

## Subscription And Usage Limits

The current frontend can display `plan` and local usage. For abuse-resistant limits:

1. Track usage in Firestore or backend by `uid`, `toolId`, and date.
2. Validate limits server-side before expensive/API-backed tool execution.
3. Update `users/{uid}.plan` only from admin or payment webhook.
4. Never trust localStorage for paid entitlement or rate limits.

## Recommended Next Hardening

- Add Firebase App Check for production domains.
- Add Cloud Functions/Admin SDK for custom claims.
- Add audit logs for admin role, status, and plan changes.
- Add backend endpoint that verifies Firebase ID tokens for payment and premium actions.
- Add Firestore rules tests using Firebase Emulator Suite.
- Add MFA for admin accounts from Firebase Authentication settings.
