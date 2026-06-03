# Auth Testing Checklist

Generated: 2026-05-29

## Firebase Setup

- [ ] `.env` has all `VITE_FIREBASE_*` values.
- [ ] Email/Password provider is enabled.
- [ ] Google provider is enabled.
- [ ] `localhost`, `127.0.0.1`, and production domain are authorized.
- [ ] `firestore.rules` deployed.
- [ ] `storage.rules` deployed if Firebase Storage is used.

## Signup

- [ ] Name is required.
- [ ] Invalid email shows a friendly message.
- [ ] Weak password is blocked.
- [ ] Confirm password mismatch is blocked.
- [ ] Terms checkbox is required.
- [ ] Duplicate email shows a friendly error.
- [ ] User profile document is created in `users/{uid}`.
- [ ] Verification email is sent.

## Login

- [ ] Email/password login works.
- [ ] Wrong password shows a friendly error.
- [ ] User not found shows a friendly error.
- [ ] Too many attempts warning appears.
- [ ] Submit button disables while loading.
- [ ] Remember-me persistence survives refresh.
- [ ] Session persistence works after browser refresh.

## Google Login

- [ ] Google popup login works.
- [ ] Popup closed error is handled.
- [ ] Existing email with different provider is handled.
- [ ] New Google user profile document is created.
- [ ] Existing Google user profile is preserved.

## Password Reset

- [ ] Forgot password validates email.
- [ ] Reset email sends successfully.
- [ ] Rate limit/network errors show readable messages.
- [ ] Success state appears after sending.

## Email Verification

- [ ] `/verify-email` opens for signed-in users.
- [ ] Resend button has cooldown.
- [ ] Refresh status updates verified state.
- [ ] Dashboard is blocked while verification is required.
- [ ] Google users are treated as verified.

## Protected Routes

- [ ] Logged-out user cannot access `/dashboard`.
- [ ] Logged-out user cannot access `/profile`.
- [ ] Logged-out user cannot access `/settings`.
- [ ] Logged-in user is redirected away from login/signup.
- [ ] Login returns user to originally requested protected page.
- [ ] Non-admin user cannot access `/admin`.
- [ ] Admin user can access `/admin`.
- [ ] Blocked user is prevented from using protected pages.

## Profile And Settings

- [ ] Profile page shows name, email, UID, role, plan, status, created date, last login.
- [ ] Name update works.
- [ ] Photo URL validation works.
- [ ] Password change works for password users.
- [ ] Google users see password-change limitation.
- [ ] Delete account requires `DELETE` confirmation.
- [ ] Delete account handles recent-login errors.
- [ ] Logout clears local auth state.

## Firestore Rules

- [ ] User can read own profile.
- [ ] User can update own name/photo/preferences only.
- [ ] User cannot change own role.
- [ ] User cannot change own plan.
- [ ] User cannot change own status.
- [ ] Admin can list users.
- [ ] Admin can update users.
- [ ] Public tools/categories read works.
- [ ] Payments/analytics/admin logs are blocked for normal users.

## UX And Production

- [ ] Mobile layout has no horizontal scroll.
- [ ] Dark mode readable.
- [ ] No browser console errors.
- [ ] Missing Firebase env shows a safe warning, not white screen.
- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
