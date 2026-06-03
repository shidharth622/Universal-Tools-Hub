# Owner Next Steps

Generated: 2026-05-26

## Step 1: Add Firebase

What to do:
Create Firebase project, web app, and enable Auth providers.

Where to go:
Firebase Console > Authentication > Sign-in method.

What to copy:
Web app config values.

Where to paste:
Local `.env` and deployment env using `.env.example`.

How to test:
Open `/signup`, `/login`, `/forgot-password`, `/dashboard`.

## Step 2: Add Admin Access

What to do:
Choose the owner Firebase user.

Where to go:
Firebase Console > Authentication > Users.

What to copy:
UID or email.

Where to paste:
`VITE_ADMIN_USER_UID` or `VITE_ADMIN_USER_EMAIL`.

How to test:
Login as owner and open `/admin`.

## Step 3: Add Firestore Rules

What to do:
Create Firestore and apply secure rules.

Where to go:
Firebase Console > Firestore Database > Rules.

What to copy:
Rules from `FIRESTORE_RULES.md`.

Where to paste:
Firestore rules editor.

How to test:
Signed-out users cannot read/write private data.

## Step 4: Add AdSense

What to do:
Create ad units and get publisher/slot IDs.

Where to go:
Google AdSense.

Where to paste:
`VITE_ADSENSE_*` env values.

How to test:
Deploy to production and inspect ad slots.

## Step 5: Add Analytics

What to do:
Create GA4/Clarity projects.

Where to paste:
`VITE_GA_MEASUREMENT_ID`, `VITE_CLARITY_ID`.

How to test:
Use realtime analytics.

## Step 6: Add Payment

What to do:
Create Stripe product/prices and webhook.

Where to paste:
Backend/serverless env: `STRIPE_SECRET_KEY`, price IDs, webhook secret.

How to test:
Use Stripe test checkout and webhook logs.

## Step 7: Add Live APIs

What to do:
Choose trusted providers for IFSC, domain, weather, maps, AI image/video, and exchange rates.

Where to paste:
Backend env only.

How to test:
Use known valid inputs and compare with provider results.

## Step 8: Review Legal Pages

What to do:
Add real owner/business details and legal review.

Where to edit:
`src/pages/StaticPages.tsx`.

How to test:
Open footer/legal links.

## Step 9: Deploy

What to do:
Deploy `npm run build` output to Vercel/Netlify.

Where to set env:
Hosting dashboard > Environment Variables.

How to test:
Run the post-deploy checklist in `DEPLOYMENT_GUIDE.md`.

## Step 10: Final QA

What to do:
Test mobile, desktop, auth, tools, payment, ads, SEO, and admin.

Where to read:
`PRODUCTION_READINESS_REPORT.md`, `BUILD_REPORT.md`, and all setup guides.
