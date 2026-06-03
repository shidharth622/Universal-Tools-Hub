# Admin Setup Guide

Generated: 2026-05-25

## Current Admin Model

The frontend checks VITE_ADMIN_USER_UID and VITE_ADMIN_USER_EMAIL to show and guard admin pages behind Firebase sign-in. This is acceptable as an early owner-only setup but not enough for high-value production administration.

## Required For Production

- Use Firebase custom claims or a backend-verified role document.
- Verify ID tokens on the backend before returning admin data.
- Never rely on localStorage or frontend-only checks for destructive admin actions.
- Keep admin audit logs for brand, tool, payment, ad, assistant, and localization changes.

## Initial Setup

1. Enable Firebase Auth.
2. Sign in as the owner account.
3. Copy the Firebase UID.
4. Set VITE_ADMIN_USER_UID in hosting env.
5. Redeploy.
6. Replace this with custom claims before adding sensitive admin operations.
