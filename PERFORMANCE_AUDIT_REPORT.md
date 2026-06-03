# Performance Audit Report

Generated: 2026-05-25

## 2026-05-26 Addendum

- Previous build passed with a Vite large chunk warning. This is not a launch blocker but is a real optimization item.
- Recommended next performance fixes: route-level lazy loading for large tool bundles, split PDF/image/video tool code, and lazy-load admin/assistant-heavy surfaces.
- Category filtering uses memoized list calculation and a lightweight normalized category matcher.
- Horizontal chip drag/scroll uses refs and event cleanup to avoid heavy rerenders.
- Latest production build output still warns about large chunks: `pdf` bundle around 844 kB and main app bundle around 2 MB before gzip. Use route-level dynamic imports and split heavy PDF/tool modules in a later optimization pass.

## Checked

- Production Vite build.
- Bundle chunk output.
- Shared tool shell and generated routes.
- SEO generation output volume.

## Build Result

Production build passed. Vite reported large chunk warnings:

- Main app chunk: about 2,030 kB minified, about 536 kB gzip.
- PDF chunk: about 844 kB minified, about 301 kB gzip.

These are warnings, not build failures. The app is shippable, but performance can be improved.

## Safe Improvements Already Present

- PDF libraries are separated into a pdf chunk.
- Tool data is centralized.
- Reusable components reduce duplicate UI.

## Recommended Next Performance Work

- Add route-level dynamic imports for heavy tool categories.
- Lazy-load PDF/image/video-heavy tools only when opened.
- Consider splitting admin, assistant, SEO article data, and tool data into separate chunks.
- Run Lighthouse on production hosting after deployment.
- Optimize any brand/social images added later.
