# Universal Tools Hub

Universal Tools Hub is a Vite + React + TypeScript online tools platform with category pages, single-tool routes, programmatic SEO, an authenticated admin surface, ad-slot infrastructure, banking/payment utilities, and production-ready frontend guardrails.

## Quick Start

```bash
npm install
npm run dev
```

Open the local app at the Vite URL shown in the terminal.

## Core Commands

```bash
npm run dev
npm run typecheck
npm run formulas:check
npm run seo:generate
npm run audit:tools
npm run build
npm run verify
```

## Environment Setup

Copy `.env.example` to `.env` and fill only the values you actually use.

Important rules:

- Never put server secrets in `VITE_*` variables.
- Keep payment, AI, and webhook secrets on the backend only.
- Banking lookup tools must not fake live results when API variables are empty.

## Production Notes

- Public marketing/tool pages are indexable.
- Search, auth, admin, maintenance, error, and account pages are marked `noindex`.
- Ad slots render safe placeholders until an AdSense publisher ID is configured.
- Firebase auth is optional; without env configuration, auth pages remain honest frontend shells instead of fake production auth.
- Tool metadata, FAQ content, and JSON-LD are generated from a shared SEO registry.

## Project Areas

- `src/data/` tool, category, and dataset definitions
- `src/tools/` tool implementations and tool routing
- `src/pages/` top-level pages and category experiences
- `src/components/` reusable UI, ads, SEO content, and navigation
- `src/seo/` SEO metadata, schemas, programmatic content, and registry logic
- `src/utils/` calculations, API helpers, analytics hooks, downloads, and validation
- `scripts/` SEO generation, formula checks, and audit/report scripts

## Documentation

- [Deployment Guide](./DEPLOYMENT_GUIDE.md)
- [SEO Guide](./SEO_GUIDE.md)
- [Admin Guide](./ADMIN_GUIDE.md)
- [Ads Setup Guide](./ADS_SETUP_GUIDE.md)
- [AI Video Studio Setup](./AI_VIDEO_STUDIO_SETUP.md)
- [Developer Notes](./DEVELOPER_NOTES.md)

## Trust and Safety

- Do not expose API keys or secrets in the frontend bundle.
- Do not claim live banking, payment, or government verification unless an actual trusted API is connected.
- Do not store OTP, PIN, CVV, passwords, or full sensitive banking credentials in browser storage.
- Review all generated copy and calculator outputs before using them in real workflows.
