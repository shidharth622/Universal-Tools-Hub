# Owner Project Map

Generated: 2026-05-26

## Checkpoint

Git status was checked before this audit. The repository already had many modified and untracked files, so no Git checkpoint/commit was created to avoid mixing with your existing work.

## Stack

- Framework: React 19, TypeScript, Vite 7, Tailwind CSS 4.
- Package manager: npm with `package-lock.json`.
- Routing style: app-level route state in `src/context/AppContext.tsx` and page switch in `src/App.tsx`.
- Backend/API style: Vercel/serverless style routes under `api/`.
- Auth: Firebase Auth SDK under `src/lib/firebase.ts`, `src/lib/firebaseAuth.ts`, `src/context/AuthContext.tsx`.
- Payments: Stripe/Razorpay serverless route structure under `api/stripe/` and `api/razorpay/`.
- SEO: runtime manager in `src/seo/SEOManager.tsx`, generation scripts in `scripts/`.

## Important Folders

| Path | Purpose | Owner edit? |
|---|---|---|
| `src/App.tsx` | Main page/router switch, protected admin/dashboard routes, global widget/layout mount | Usually no |
| `src/context/AppContext.tsx` | Global app state: routing, dark mode, locale, currency, favorites, premium state, ads | Only advanced edits |
| `src/context/AuthContext.tsx` | Firebase Auth state and helpers | Usually no |
| `src/data/tools.ts` | Main tool/category registry and legacy tool metadata | Yes, for tools/categories |
| `src/data/*Data.ts` | Large category-specific tool datasets | Yes, for adding tools |
| `src/tools/` | Tool implementations and shared tool routers | Yes, for tool logic |
| `src/pages/` | Homepage, all tools, login/signup, premium, dashboard, static/legal, admin pages | Yes, for page content |
| `src/components/` | Navbar, footer, cards, assistant, auth, brand, global UI, tool previews | Advanced edits |
| `src/config/brandAssets.ts` | Central logo/brand asset paths | Yes |
| `src/config/appConfig.ts` | Central app/SEO/editable config | Yes |
| `src/seo/` | SEO metadata, structured data, programmatic SEO | Yes, for SEO content |
| `api/` | Serverless endpoints for assistant, AI, currency, live data, Stripe, Razorpay | Backend/API setup |
| `public/` | Favicon/logo, robots, sitemap, redirects | Yes, for public assets |
| `scripts/` | Tool validation and SEO generation scripts | Usually no |

## Routes And Main Pages

| Route/Page state | File |
|---|---|
| Home | `src/pages/HomePage.tsx` |
| All tools | `src/pages/AllToolsPage.tsx` |
| Trending tools | `src/pages/AllToolsPage.tsx` with `filterTrending` |
| New tools | `src/pages/AllToolsPage.tsx` with `filterNew` |
| Tool page | `src/tools/ToolRouter.tsx` |
| Search | `src/pages/SearchResultsPage.tsx` |
| AI assistant | `src/pages/AIAssistant.tsx` and `src/components/assistant/` |
| Premium | `src/pages/PremiumPage.tsx` |
| Dashboard/profile/settings | `src/pages/DashboardPage.tsx`, `src/pages/ProfilePage.tsx`, `src/pages/SettingsPage.tsx` |
| Login/signup/forgot password | `src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`, `src/pages/ForgotPasswordPage.tsx` |
| Admin | `src/pages/AdminPanel.tsx`, `src/pages/admin/*` |
| Static/legal pages | `src/pages/StaticPages.tsx` |

## Owner Manual Edit Files

- Add/change tools: `src/data/tools.ts` and category data files in `src/data/`.
- Change brand/logo assets: `src/config/brandAssets.ts`.
- Change app name/default SEO: `src/config/appConfig.ts`, `src/seo/`.
- Change Firebase/public env values: local `.env`, based on `.env.example`.
- Change payment/API secrets: backend or Vercel serverless env only, based on `.env.example`.
- Change public SEO files: run `npm run seo:generate` after route/content changes.

## Current Audit Snapshot

- Total tools in generated status report: 544.
- Local/frontend tools: 529.
- API/live-data required tools: 15.
- Category filtering bug was fixed in `src/pages/AllToolsPage.tsx` and `src/utils/categoryMatching.ts`.
- Horizontal category chip swipe/drag was fixed with `src/components/HorizontalScrollChips.tsx`.
