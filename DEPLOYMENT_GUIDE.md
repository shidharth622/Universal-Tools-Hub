# Deployment Guide

## 2026-05-26 Audit Addendum

- Build output: Vite `dist/`.
- Local command: `npm run dev`.
- Production command: `npm run build`.
- Set all frontend `VITE_*` values in the hosting dashboard.
- Set AI, Stripe, Razorpay, SMTP, database, JWT, exchange-rate, and live-data secrets only in backend/serverless env.
- Add Firebase Authorized domains for localhost and production domain.
- Configure Stripe webhook URL after deployment.
- Run `npm run seo:generate` before final deployment if routes/tool metadata changed.

## 1. Prepare environment variables

- Copy `.env.example` to the deployment platform.
- Set `VITE_SITE_URL` to the final canonical domain.
- Configure only frontend-safe `VITE_*` variables in the browser build.
- Keep Stripe, Razorpay, OpenAI, xAI/Grok, and webhook secrets on the backend/serverless side only.

## 2. Run verification locally

```bash
npm install
npm run verify
```

## 3. Static asset generation

`npm run seo:generate` refreshes:

- `public/sitemap.xml`
- `public/robots.txt`

## 4. Deploy targets

- Vercel: `npm run build` output in `dist/`
- Netlify: `npm run build` output in `dist/`
- Static hosting/CDN: serve `dist/` and route SPA paths to `index.html`

## 5. Post-deploy checks

- Open homepage, category pages, and several tool pages
- Confirm canonical URLs use the real domain
- Confirm auth/admin pages are `noindex`
- Confirm ad placeholders disappear only when a valid AdSense ID is configured
- Confirm banking lookup tools show API-required states when endpoints are empty
