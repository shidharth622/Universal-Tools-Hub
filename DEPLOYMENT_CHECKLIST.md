# Deployment Checklist

Generated: 2026-05-25

## Pre-Deploy

- Run npm run verify.
- Run npm run build.
- Confirm .env is not committed.
- Fill production env vars in hosting dashboard.
- Set FRONTEND_URL to the exact production origin.
- Add production domain to Firebase authorized domains.
- Configure Stripe webhook URL and secret.
- Regenerate sitemap with npm run seo:generate.
- Confirm robots.txt and sitemap.xml are deployed.

## Smoke Test After Deploy

- Homepage loads.
- /tools and at least 10 major tool pages load.
- /categories/image-generation-tools and /categories/video-generation-editing-tools load.
- Login/signup/logout/password reset work.
- Google sign-in works on production domain.
- Admin page is blocked for non-admin users.
- Premium checkout opens only with Stripe env configured.
- Premium status does not activate without verified backend response.
- AI assistant local tool mode works.
- AI backend mode returns a real response only when the selected backend provider key is configured, such as `OPENAI_API_KEY`, `XAI_API_KEY`, `GROK_API_KEY`, or `GEMINI_API_KEY`.
- Voice mic button prompts for permission in supported browsers.
- Copy/download actions work.
- Dark/light mode and mobile layouts are usable.

## Rollback Notes

Keep the previous production deployment available. If auth/payment/API env variables are missing, roll back or disable affected features via env flags until setup is complete.
