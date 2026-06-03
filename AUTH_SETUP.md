# Firebase Auth Setup

Generated: 2026-05-29

## Project Stack

- Frontend: React 19 + Vite + TypeScript + Tailwind CSS
- Routing: custom `AppContext` path state, not React Router routes
- Auth SDK: Firebase Auth web SDK
- Database: Firestore user profiles in `users/{uid}`
- Admin source: Firestore `users/{uid}.role = "admin"` or `"super_admin"` with optional env fallback during owner setup
- Backend/API: optional server endpoints for Stripe/AI/live data; no frontend secrets required

## Firebase Console Setup

1. Create or open your Firebase project.
2. Go to Authentication > Sign-in method.
3. Enable Email/Password.
4. Enable Google and add your support email.
5. Go to Authentication > Settings > Authorized domains.
6. Add `localhost`, `127.0.0.1`, and your production domain.
7. Go to Firestore Database and create a production database.
8. Deploy `firestore.rules`.
9. If Storage is used, deploy `storage.rules`.

## Environment Variables

Add these frontend public Firebase values to `.env`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
VITE_REQUIRE_EMAIL_VERIFICATION=true
```

Firebase web config is public by design, but never put service account JSON, Admin SDK keys, Stripe secret keys, SMTP passwords, or private AI keys in frontend env.

## User Profile Document

The app creates/repairs this document after signup/login:

```txt
users/{uid}
```

Fields:

- `uid`
- `name`
- `email`
- `photoURL`
- `provider`
- `role`: `user`, `admin`, or `super_admin`
- `plan`: `free`, `pro`, or `premium`
- `emailVerified`
- `createdAt`
- `updatedAt`
- `lastLoginAt`
- `status`: `active` or `blocked`
- `usageLimits`
- `preferences`

## First Admin User

1. Sign up in the website.
2. Open Firebase Console > Firestore > `users/{uid}`.
3. Set `role` to `super_admin` for the owner account, or `admin` for limited admins.
4. Keep `status` as `active`.
5. Set `VITE_ENABLE_ADMIN_PANEL=true`.
6. Refresh and open `/admin`.

For high-security production, create admin custom claims from a trusted backend/Cloud Function and check both custom claims and Firestore role in security rules.

## Deploy Rules

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

## Common Errors

- `auth/unauthorized-domain`: add current domain to Firebase Authorized domains.
- `auth/configuration-not-found`: enable Email/Password or Google provider.
- `Missing or insufficient permissions`: deploy `firestore.rules` or check role/status fields.
- Google popup closes: user cancelled or browser blocked popups.
- Email not verified: open `/verify-email`, resend email, then refresh status.
