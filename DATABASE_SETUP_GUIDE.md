# Database Setup Guide

Generated: 2026-05-26

The app currently works mostly with local/browser storage plus API-ready backend routes. Durable user data needs Firestore or another backend database before launch.

## Recommended Firestore Collections

| Collection | Purpose | Read | Write |
|---|---|---|---|
| `users/{uid}` | User profile, preferences, role summary | Owner user/admin | Owner user/admin |
| `users/{uid}/favorites` | Favorite tools | Owner user | Owner user |
| `users/{uid}/savedResults` | Saved calculator/generator outputs | Owner user | Owner user |
| `users/{uid}/toolUsage` | User-level recent/usage history | Owner user | Owner user |
| `users/{uid}/assistantChats` | Optional AI assistant chat history | Owner user | Owner user |
| `subscriptions/{uid}` | Subscription entitlement snapshot | Owner user/admin/backend | Backend only |
| `payments/{paymentId}` | Payment/webhook records | Admin/backend | Backend only |
| `adminSettings/{doc}` | Site, ads, assistant, localization settings | Admin | Admin/backend |
| `contactMessages/{messageId}` | Contact/support messages | Admin | Public create with validation/backend |
| `feedback/{feedbackId}` | Feedback/report bug messages | Admin | Public create with validation/backend |
| `blogPosts/{postId}` | Optional dynamic blog content | Public | Admin |

## Example User Document

```json
{
  "uid": "firebase-uid",
  "email": "owner@example.com",
  "displayName": "Owner",
  "role": "user",
  "createdAt": "serverTimestamp",
  "preferences": {
    "language": "en",
    "currency": "USD",
    "darkMode": true
  }
}
```

## Recommended Firestore Rules

Use `FIRESTORE_RULES.md` as the starting point. Do not use public write rules.

## Backend Requirements

- Verify Firebase ID token before reading/writing private user data.
- Do not trust user UID from request body alone.
- Payment/subscription writes should happen from backend/webhook only.
- Never store OTP, PIN, CVV, passwords, API keys, or full card numbers.

## Testing Checklist

- Logged-out user cannot read private docs.
- User A cannot read User B docs.
- Admin role can read admin collections only after server-side verification.
- Payment webhook writes subscription status without frontend involvement.
