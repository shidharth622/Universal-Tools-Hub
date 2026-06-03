# Admin Panel Setup

Generated: 2026-05-31

## What Was Added

The admin panel now uses the existing Firebase Auth session and Firestore role checks. It does not replace login/signup/Google auth.

Admin roles:

- `users/{uid}.role = "user"`: normal user
- `users/{uid}.role = "admin"`: can manage tools, categories, ads, blog, SEO, notifications, support, reports and analytics pages
- `users/{uid}.role = "super_admin"`: can manage admins, roles, user plans, payments, subscriptions, sensitive settings and logs

## Admin Routes

- `/admin`
- `/admin/dashboard`
- `/admin/users`
- `/admin/admins`
- `/admin/tools`
- `/admin/categories`
- `/admin/ai-tools`
- `/admin/ai-assistant`
- `/admin/ads`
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

## First Super Admin Setup

Option A, Firebase Console:

1. Create an account normally from the website.
2. Open Firebase Console.
3. Go to Firestore Database.
4. Open `users` collection.
5. Open your UID document.
6. Set:

```txt
role = "super_admin"
status = "active"
plan = "premium"
```

7. Set frontend env:

```env
VITE_ENABLE_ADMIN_PANEL=true
```

8. Restart dev server or redeploy.
9. Logout/login again.
10. Open `/admin`.

## Firestore Rules

Deploy the updated rules:

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

Rules now protect:

- Normal users cannot change their own `role`, `plan`, or `status`.
- Admins can read/list users and manage operational collections.
- Only super admins can change roles/plans and manage sensitive payment/settings/log collections.
- Public tools/categories/blog read is allowed only where safe.
- Unknown collections are denied by default.

## Collections Used

- `users`
- `tools`
- `categories`
- `subscriptions`
- `payments`
- `coupons`
- `ads`
- `blogPosts`
- `supportTickets`
- `notifications`
- `reports`
- `siteSettings`
- `seoSettings`
- `aiAssistantSettings`
- `securityLogs`
- `analyticsEvents`
- `adminLogs`

## Testing Checklist

- Login as normal user and open `/admin`: access denied.
- Login as super admin and open `/admin`: dashboard loads.
- Open `/admin/users`: users list loads after rules deploy.
- Change a user status as admin: works.
- Change a user role as normal admin: blocked.
- Change a user role as super admin: works.
- Open `/admin/tools` and sync one tool to Firestore.
- Open `/admin/categories` and sync one category to Firestore.
- Open `/admin/system-health` and verify setup warnings.
- Open `/admin/manual-tasks` and complete owner checklist.
- Run `npm run typecheck` and `npm run build`.

## Production Notes

- Payment/subscription writes should come from backend webhooks, not browser-only admin actions.
- AI provider secret keys must be backend/server env only.
- Add Firebase App Check before public launch.
- For enterprise-grade admin security, add Firebase custom claims from a trusted backend and include them in Firestore rules.
