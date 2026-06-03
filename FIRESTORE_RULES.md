# Firestore Rules and Data Safety

Generated: 2026-05-29

Production rules are now in `firestore.rules`. Deploy them from Firebase CLI after reviewing your final collection names:

```bash
firebase deploy --only firestore:rules
```

## What The Rules Protect

- Users can read/update their own profile only.
- Users cannot change their own `role`, `plan`, or `status`.
- Admins can list users after `users/{uid}.role` is set to `admin` or `super_admin`.
- Only `super_admin` can change roles, user plans, sensitive settings, payment/subscription documents, and destructive admin data.
- Public `tools`, `categories`, `blogPosts`, and `publicSettings` are readable.
- Payments, analytics, admin logs, subscriptions, and usage writes are protected.
- Default fallback denies unknown collections.

## First Admin Setup

1. Sign up normally.
2. Open Firebase Console > Firestore > `users/{uid}`.
3. Change `role` from `user` to `super_admin`.
4. Keep `status` as `active`.
5. Refresh the website and open `/admin`.

For stronger production admin enforcement, add Firebase custom claims from a trusted backend/Cloud Function and update the `isAdmin()` rule to also check `request.auth.token.admin == true`.

## Do Not Store

- OTP, UPI PIN, ATM PIN, card PIN, CVV, passwords.
- Private API keys, private tokens, seed phrases, private keys.
- Full payment card data.
- Firebase service account JSON in frontend code or public env.
- Sensitive uploaded media unless retention, deletion, and storage rules are reviewed.
