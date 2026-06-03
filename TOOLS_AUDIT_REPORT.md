# Tools Audit Report

Generated: 2026-05-26

## Summary

- Total tools audited from generated status: 544.
- Local/frontend working tools: 529.
- API/live-data required tools: 15.
- Full per-tool table is maintained in `TOOL_WORKING_STATUS.md`.
- Formula validation is handled by `scripts/verify-tool-formulas.mjs`.
- Registry validation is handled by `scripts/generate-tool-validation-report.mjs`.

## Data Sources

| Source | Purpose |
|---|---|
| `src/data/tools.ts` | Main categories, merged tool registry, legacy tools |
| `src/data/bankingPaymentData.ts` | Banking and payment tools |
| `src/data/videoGenerationData.ts` | Video generation/editing tools |
| `src/data/imageGenerationData.ts` | Image generation tools |
| `src/data/*Data.ts` | Business, legal, ecommerce, real estate, marketing, travel, wedding, resume, recipe tools |
| `src/tools/ToolRouter.tsx` | Tool route/component resolver |
| `src/utils/toolPlatform.ts` | Tool shell helpers and route/category matching |

## Status Table

| Area | Status | Notes |
|---|---|---|
| Tool cards route to pages | Working | Tool routing is centralized and validation report exists. |
| Tool category filters | Fixed | Robust slug matching now supports `tool.category`, `tool.categorySlug`, `tool.categoryId`, and `tool.categories`. |
| Trending category empty bug | Fixed | Trending/new views now fall back to all tools in the selected category if that category has no trending/new subset. |
| Horizontal chips | Fixed | Swipe, drag, trackpad, arrows, active auto-scroll, and no-wrap behavior added. |
| Local calculators | Working with QA | Formula test script passes. |
| Local prompt/script tools | Working with QA | Template-based local outputs, no fake API generation. |
| API/live tools | Needs API | Live lookup/generation tools show honest API-required states. |
| SEO metadata | Strong foundation | Tool SEO registry and generated reports present. |

## API-Required Tool Types

These must not show fake results until a trusted backend/API is connected:

- IFSC/bank branch/SWIFT/bank holiday lookup.
- Real image generation/editing/upscale/background removal.
- Real video generation/editing/rendering/auto-captioning/compression.
- Domain availability, WHOIS, DNS, SSL, uptime, IP intelligence.
- Live exchange rates and external market/weather/maps data.

## Owner Actions

- Keep `TOOL_WORKING_STATUS.md` as the source of truth for exact per-tool status.
- Run `npm run audit:tools` after adding/removing tools.
- Run `npm test` after changing calculator formulas.
- Add trusted API credentials only in backend env for live/API tools.
