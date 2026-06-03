# Broken Flows Report

Generated: 2026-05-26

## Fixed In Code

| Flow | Problem | Fixed files | Status |
|---|---|---|---|
| Category chip horizontal scroll | Mobile swipe/desktop drag did not reliably expose all categories | `src/components/HorizontalScrollChips.tsx`, `src/pages/AllToolsPage.tsx`, `src/index.css` | Fixed |
| Category chip filtering | Clicking chips did not always update result cards | `src/pages/AllToolsPage.tsx`, `src/utils/categoryMatching.ts` | Fixed |
| Trending category empty state | Many categories showed "No tools found" on trending pages because no trending subset existed | `src/pages/AllToolsPage.tsx` | Fixed |
| Category URL state | Query parameter needed to sync with selected chip | `src/pages/AllToolsPage.tsx` | Fixed |

## Flows That Require Manual Setup

| Flow | Current behavior | Owner action |
|---|---|---|
| Firebase login/signup | Real SDK, missing env/provider setup until owner config | Add Firebase env and enable providers |
| Google login | Real SDK, requires Firebase provider and authorized domains | Enable Google provider |
| Premium checkout | Serverless routes exist, needs Stripe env/prices/webhook | Configure Stripe |
| Razorpay | API routes exist, not primary Premium frontend flow | Configure only if needed |
| Contact form delivery | Static/contact foundation | Add backend/email provider |
| Live data/API tools | Honest API-required notices | Add trusted APIs |
| AI backend chat | Local helper mode works | Add backend AI key if needed |

## Code Audit Notes

- No fake payment success was added.
- API-required tools should continue to show setup notices until real APIs are configured.
- `href="#"` scan did not find active bad app links in `src`.
- Build/typecheck/test status is in `BUILD_REPORT.md`.
