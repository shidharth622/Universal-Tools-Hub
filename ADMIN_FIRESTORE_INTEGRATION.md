# Admin Firestore Integration

This project now has a real public data bridge between the admin panel and the website UI.

## Firestore Edition

Detected database:

- Project: `univarsaltoolshub`
- Database: `(default)`
- Edition: `STANDARD`
- Type: `FIRESTORE_NATIVE`

## Public Collections

The public website reads these Firestore collections with safe local fallbacks:

- `tools` with `status: "active"`
- `aiTools` with `status: "active"`
- `categories` with `status: "active"`
- `blogPosts` with `status: "published"`
- `plans` with `status: "active"`
- `ads` with `status: "active"`
- `notifications` with `status: "active"`
- `legalPages` with `status: "published"`
- `siteSettings/main`
- `seoSettings/main`
- `aiAssistantSettings/main`

If Firestore is unavailable, missing, or blocked by rules, the website keeps working from the existing local registry.

## Admin Routes

Protected admin routes include:

- `/admin`
- `/admin/users`
- `/admin/admins`
- `/admin/tools`
- `/admin/categories`
- `/admin/ai-tools`
- `/admin/ai-assistant`
- `/admin/ads`
- `/admin/plans`
- `/admin/subscriptions`
- `/admin/payments`
- `/admin/coupons`
- `/admin/blog`
- `/admin/seo`
- `/admin/analytics`
- `/admin/notifications`
- `/admin/support`
- `/admin/reports`
- `/admin/security`
- `/admin/settings`
- `/admin/legal`
- `/admin/logs`
- `/admin/system-health`
- `/admin/manual-tasks`

## Publishing Rules

To show content on the public website:

- Tools/categories/plans/ads/notifications must use `status: "active"`.
- Blog/legal pages must use `status: "published"`.
- Draft or disabled documents stay hidden from public users.
- Public pages never depend on mock data from admin forms.

## First Admin

Your first admin should have this Firestore document:

```json
{
  "role": "super_admin",
  "status": "active",
  "plan": "premium"
}
```

Path:

```text
users/{uid}
```

Only `super_admin` can update roles/plans and deploy highly sensitive settings safely.

## Deploy Rules

Deploy security rules after review:

```bash
npx -y firebase-tools@latest deploy --only firestore:rules
```

If Storage is used for profile images, deploy storage rules too:

```bash
npx -y firebase-tools@latest deploy --only storage
```

## Verification

Run these locally before production deploy:

```bash
npm run typecheck
npm run build
```

Both passed after this integration.
