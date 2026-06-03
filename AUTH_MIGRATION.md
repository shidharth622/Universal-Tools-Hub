# Auth & Security Migration Guide

## Overview
This project has been upgraded with:
- **Firebase Authentication** for secure sign-in/sign-up/password-reset flows
- **Auth-based route protection** for dashboard, profile, settings, and admin pages
- **Admin authorization system** tied to Firebase user credentials (UID or email)
- **Premium billing linked to authenticated users** (instead of anonymous device-based sessions)
- **Cookie consent banner** for GDPR compliance
- **Improved session persistence** with remember-me functionality

## Key Changes

### 1. Authentication System (Firebase)
- **Location**: `src/utils/firebase.ts` (setup), `src/context/AuthContext.tsx` (provider)
- **Features**:
  - Email/password sign-up and login
  - Google OAuth sign-in
  - Password reset via email
  - Email verification (optional)
  - Persistent sessions with "remember me" checkbox
  - Automatic persistence cleanup on logout

### 2. Protected Routes
- **Auth-required pages** (redirects to login if not authenticated):
  - `/dashboard`
  - `/profile`
  - `/settings`
  
- **Authenticated user redirection** (logged-in users skip to dashboard):
  - `/login`
  - `/signup`
  - `/forgot-password`

### 3. Admin Panel Refactor
**Before:**
- Local PIN-based authentication stored in localStorage
- Security risk: PIN visible in browser dev tools
- No server-side validation

**After:**
- Firebase-based authentication required
- Admin access limited to configured Firebase users
- Admin visibility in navbar only for authorized users
- Admin panel shows authenticated user info and provides "Sign out" button

**Setup:**
1. Configure environment variables in `.env`:
   ```
   VITE_ENABLE_ADMIN_PANEL=true
   VITE_ADMIN_USER_UID=your_firebase_uid
   VITE_ADMIN_USER_EMAIL=your_email@example.com
   ```

2. Either the `UID` or `EMAIL` must match the logged-in user to grant admin access.

### 4. Premium/Billing Changes
**Before:**
- Premium status stored in localStorage with device-specific session key
- Transferring devices required manual logout/login

**After:**
- Premium customer ID tied to authenticated user (per-user storage)
- Billing history accessible across authenticated sessions
- Checkout flow requires login → ties payment to user account
- Device logout removes local premium session, but user retains billing history

**Migration**: Existing device-based sessions fall back to global key if user-specific key not found.

### 5. Cookie Consent
- **Location**: `src/components/CookieConsent.tsx`
- Banner displays once and stores consent in localStorage (`uthub_cookie_consent`)
- Links to cookie policy page (`/cookies`)
- Required for GDPR compliance in EU regions

### 6. Environment Variables
See `.env.example` for full configuration. Key additions:
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_ENABLE_ADMIN_PANEL
VITE_ADMIN_USER_UID
VITE_ADMIN_USER_EMAIL
```

## File Structure

```
src/
├── context/
│   ├── AuthContext.tsx (NEW: Firebase auth provider)
│   └── AppContext.tsx (UPDATED: per-user premium storage)
├── pages/
│   ├── LoginPage.tsx (NEW: email/password/Google login)
│   ├── SignupPage.tsx (NEW: create account)
│   ├── ForgotPasswordPage.tsx (NEW: password reset)
│   ├── DashboardPage.tsx (NEW: auth-required homepage)
│   ├── ProfilePage.tsx (NEW: user profile stub)
│   ├── SettingsPage.tsx (NEW: user settings stub)
│   ├── AdminPanel.tsx (REFACTORED: auth-based, no PIN)
│   └── StaticPages.tsx (INCLUDES: CookiePage for policy)
├── components/
│   ├── Navbar.tsx (UPDATED: dynamic nav based on auth state)
│   ├── CookieConsent.tsx (NEW: GDPR banner)
│   └── Footer.tsx (UPDATED: login/help links)
├── seo/
│   └── SEOManager.tsx (UPDATED: metadata for new pages)
├── utils/
│   └── firebase.ts (NEW: Firebase config/init)
└── App.tsx (UPDATED: AuthProvider wraps app)
```

## Deployment Checklist

1. **Firebase Setup**:
   - Create a Firebase project at console.firebase.google.com
   - Enable Authentication (Email/Password, Google OAuth)
   - Copy Web SDK config to `.env`

2. **Environment**:
   - Copy `.env.example` to `.env.local`
   - Fill in Firebase credentials
   - Set admin user UID/email
   - Configure premium pricing (USD)

3. **Backend API** (if using Stripe):
   - Ensure `/api/stripe/verify-checkout-session` can fetch user from Stripe
   - Update to accept Firebase user ID/email for billing linkage
   - Implement Stripe customer lookup by Firebase UID

4. **Testing**:
   - Test sign-up, login, password reset flows
   - Verify protected routes redirect to login
   - Test admin panel access (must match configured UID/email)
   - Verify premium checkout requires auth
   - Test cookie consent banner

5. **Security**:
   - Never commit `.env` or Firebase keys
   - Use HTTPS in production
   - Enable Firebase security rules for Firestore/Realtime DB (if used)
   - Set admin users via environment only (no hardcoding)

## Troubleshooting

### "useAuth must be used within AuthProvider"
- Ensure `<AuthProvider>` wraps the app (it's in `App.tsx`)
- Check that import paths are correct

### Admin panel shows "Not Found"
- Verify `VITE_ENABLE_ADMIN_PANEL=true`
- Verify logged-in user's UID or email matches `VITE_ADMIN_USER_UID` or `VITE_ADMIN_USER_EMAIL`
- Check browser console for auth state logs

### Premium session doesn't persist across devices
- User must be logged in to sync billing
- Each device stores premium customer ID under user's UID key
- "Logout premium on this device" button removes local session but preserves billing account

### Firebase import errors
- Run `npm install firebase` if not already installed
- Verify `src/utils/firebase.ts` exists and exports `auth`, `googleProvider`

## Future Enhancements

1. **Backend User Profiles**: Store user preferences, tool favorites, settings in Firestore
2. **Email Verification**: Enforce verified email before dashboard access
3. **2FA/MFA**: Add TOTP/SMS two-factor authentication for admin accounts
4. **OAuth Providers**: Add GitHub, Microsoft, Apple sign-in
5. **Social Links**: Connect user account to social media profiles for affiliate tracking
6. **Subscription Management**: Move billing validation to backend (verify JWT, not client-side)
7. **Admin Analytics**: Persistent server-side analytics instead of browser-only data
8. **Audit Logs**: Track admin actions and user account changes

## Support

For Firebase integration issues, see:
- Firebase docs: https://firebase.google.com/docs/auth
- React + Firebase: https://firebase.google.com/docs/web/setup

For Stripe integration issues, see:
- Stripe API: https://stripe.com/docs/api/checkout/sessions
- Stripe webhook setup: https://stripe.com/docs/webhooks
